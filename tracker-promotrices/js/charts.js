// Gestion des graphiques et statistiques
class ChartsManager {
    constructor() {
        this.charts = {};
    }

    // Créer le graphique de performance des promotrices
    createPerformanceChart(canvasId, entries, promotricesUniques) {
        const ctx = document.getElementById(canvasId);
        if (!ctx) return null;

        // Détruire l'ancien graphique s'il existe
        if (this.charts[canvasId]) {
            this.charts[canvasId].destroy();
        }

        const data = promotricesUniques.map(nom => {
            const promotriceEntries = entries.filter(entry => entry.nomPrenom === nom);
            return promotriceEntries.reduce((sum, entry) => sum + entry.stockVendu, 0);
        });

        const colors = this.generateColors(promotricesUniques.length);

        this.charts[canvasId] = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: promotricesUniques,
                datasets: [{
                    label: 'Ventes Total',
                    data: data,
                    backgroundColor: colors.background,
                    borderColor: colors.border,
                    borderWidth: 2,
                    borderRadius: 4,
                    borderSkipped: false,
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    title: {
                        display: true,
                        text: 'Performance des Promotrices',
                        font: {
                            size: 16,
                            weight: 'bold'
                        }
                    },
                    legend: {
                        display: false
                    },
                    tooltip: {
                        backgroundColor: 'rgba(0, 0, 0, 0.8)',
                        titleColor: 'white',
                        bodyColor: 'white',
                        borderColor: 'rgba(255, 255, 255, 0.2)',
                        borderWidth: 1,
                        cornerRadius: 8,
                        callbacks: {
                            label: function(context) {
                                return `Ventes: ${context.parsed.y}`;
                            }
                        }
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        grid: {
                            color: 'rgba(0, 0, 0, 0.1)'
                        },
                        ticks: {
                            font: {
                                size: 12
                            }
                        }
                    },
                    x: {
                        grid: {
                            display: false
                        },
                        ticks: {
                            font: {
                                size: 12
                            },
                            maxRotation: 45
                        }
                    }
                },
                animation: {
                    duration: 1000,
                    easing: 'easeInOutQuart'
                }
            }
        });

        return this.charts[canvasId];
    }

    // Créer un graphique en secteurs pour la répartition des gadgets
    createGadgetsChart(canvasId, entries) {
        const ctx = document.getElementById(canvasId);
        if (!ctx) return null;

        // Détruire l'ancien graphique s'il existe
        if (this.charts[canvasId]) {
            this.charts[canvasId].destroy();
        }

        // Calculer la répartition des gadgets
        const gadgetsCount = {};
        entries.forEach(entry => {
            if (entry.gadgets) {
                Object.entries(entry.gadgets).forEach(([gadget, quantity]) => {
                    gadgetsCount[gadget] = (gadgetsCount[gadget] || 0) + quantity;
                });
            }
        });

        const labels = Object.keys(gadgetsCount);
        const data = Object.values(gadgetsCount);
        const colors = this.generateColors(labels.length);

        this.charts[canvasId] = new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: labels,
                datasets: [{
                    data: data,
                    backgroundColor: colors.background,
                    borderColor: colors.border,
                    borderWidth: 2,
                    hoverOffset: 4
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    title: {
                        display: true,
                        text: 'Répartition des Gadgets Distribués',
                        font: {
                            size: 16,
                            weight: 'bold'
                        }
                    },
                    legend: {
                        position: 'bottom',
                        labels: {
                            padding: 20,
                            usePointStyle: true,
                            font: {
                                size: 12
                            }
                        }
                    },
                    tooltip: {
                        backgroundColor: 'rgba(0, 0, 0, 0.8)',
                        titleColor: 'white',
                        bodyColor: 'white',
                        borderColor: 'rgba(255, 255, 255, 0.2)',
                        borderWidth: 1,
                        cornerRadius: 8,
                        callbacks: {
                            label: function(context) {
                                const total = context.dataset.data.reduce((a, b) => a + b, 0);
                                const percentage = ((context.parsed / total) * 100).toFixed(1);
                                return `${context.label}: ${context.parsed} (${percentage}%)`;
                            }
                        }
                    }
                },
                animation: {
                    animateRotate: true,
                    duration: 1000
                }
            }
        });

        return this.charts[canvasId];
    }

    // Créer un graphique linéaire pour l'évolution des ventes
    createSalesEvolutionChart(canvasId, entries) {
        const ctx = document.getElementById(canvasId);
        if (!ctx) return null;

        // Détruire l'ancien graphique s'il existe
        if (this.charts[canvasId]) {
            this.charts[canvasId].destroy();
        }

        // Grouper les ventes par date
        const salesByDate = {};
        entries.forEach(entry => {
            const date = new Date(entry.timestamp).toLocaleDateString('fr-FR');
            salesByDate[date] = (salesByDate[date] || 0) + entry.stockVendu;
        });

        const sortedDates = Object.keys(salesByDate).sort((a, b) => {
            return new Date(a.split('/').reverse().join('-')) - new Date(b.split('/').reverse().join('-'));
        });

        const data = sortedDates.map(date => salesByDate[date]);

        this.charts[canvasId] = new Chart(ctx, {
            type: 'line',
            data: {
                labels: sortedDates,
                datasets: [{
                    label: 'Ventes Quotidiennes',
                    data: data,
                    borderColor: 'rgb(99, 102, 241)',
                    backgroundColor: 'rgba(99, 102, 241, 0.1)',
                    borderWidth: 3,
                    fill: true,
                    tension: 0.4,
                    pointBackgroundColor: 'rgb(99, 102, 241)',
                    pointBorderColor: 'white',
                    pointBorderWidth: 2,
                    pointRadius: 6,
                    pointHoverRadius: 8
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    title: {
                        display: true,
                        text: 'Évolution des Ventes',
                        font: {
                            size: 16,
                            weight: 'bold'
                        }
                    },
                    legend: {
                        display: false
                    },
                    tooltip: {
                        backgroundColor: 'rgba(0, 0, 0, 0.8)',
                        titleColor: 'white',
                        bodyColor: 'white',
                        borderColor: 'rgba(255, 255, 255, 0.2)',
                        borderWidth: 1,
                        cornerRadius: 8
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        grid: {
                            color: 'rgba(0, 0, 0, 0.1)'
                        },
                        ticks: {
                            font: {
                                size: 12
                            }
                        }
                    },
                    x: {
                        grid: {
                            display: false
                        },
                        ticks: {
                            font: {
                                size: 12
                            },
                            maxRotation: 45
                        }
                    }
                },
                animation: {
                    duration: 1000,
                    easing: 'easeInOutQuart'
                }
            }
        });

        return this.charts[canvasId];
    }

    // Générer des couleurs pour les graphiques
    generateColors(count) {
        const baseColors = [
            '#667eea', '#764ba2', '#f093fb', '#f5576c',
            '#4facfe', '#00f2fe', '#43e97b', '#38f9d7',
            '#ffecd2', '#fcb69f', '#a8edea', '#fed6e3'
        ];

        const background = [];
        const border = [];

        for (let i = 0; i < count; i++) {
            const color = baseColors[i % baseColors.length];
            background.push(color + '80'); // Ajouter transparence
            border.push(color);
        }

        return { background, border };
    }

    // Détruire tous les graphiques
    destroyAllCharts() {
        Object.values(this.charts).forEach(chart => {
            if (chart) chart.destroy();
        });
        this.charts = {};
    }

    // Redimensionner tous les graphiques
    resizeAllCharts() {
        Object.values(this.charts).forEach(chart => {
            if (chart) chart.resize();
        });
    }
}

// Instance globale
const chartsManager = new ChartsManager();

