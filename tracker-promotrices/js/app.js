// Application Tracker Promotrices - Version PWA
// Variables globales
let currentRole = 'promotrice';
let adminChart = null;
const ADMIN_PASSWORD = 'admin123';

// Initialisation de l'application
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
});

async function initializeApp() {
    try {
        // Enregistrer le Service Worker
        if ('serviceWorker' in navigator) {
            const registration = await navigator.serviceWorker.register('/sw.js');
            console.log('Service Worker enregistré:', registration);
        }

        // Initialiser les données
        loadGadgets();
        updateGadgetsDisplay();
        updatePromotriceStats();
        updateAdminDashboard();
        
        // Montrer la modal de sélection de rôle au démarrage
        document.getElementById('roleModal').classList.remove('hidden');
        
        // Ajouter les écouteurs d'événements
        setupEventListeners();
        
        // Vérifier si l'app peut être installée
        setupInstallPrompt();
        
    } catch (error) {
        console.error('Erreur lors de l\'initialisation:', error);
        offlineManager.showNotification('Erreur lors de l\'initialisation de l\'application', 'error');
    }
}

function setupEventListeners() {
    // Formulaire promotrice
    const promotriceForm = document.getElementById('promotriceForm');
    if (promotriceForm) {
        promotriceForm.addEventListener('submit', handlePromotriceFormSubmit);
    }

    // Bouton de rôle
    const roleBtn = document.getElementById('roleBtn');
    if (roleBtn) {
        roleBtn.addEventListener('click', toggleRoleModal);
    }

    // Validation en temps réel
    setupRealTimeValidation();
    
    // Gestion du redimensionnement
    window.addEventListener('resize', () => {
        chartsManager.resizeAllCharts();
    });
}

function setupRealTimeValidation() {
    const inputs = document.querySelectorAll('input[required]');
    inputs.forEach(input => {
        input.addEventListener('blur', validateInput);
        input.addEventListener('input', clearValidation);
    });
}

function validateInput(event) {
    const input = event.target;
    const isValid = input.checkValidity();
    
    input.classList.remove('input-valid', 'input-invalid');
    
    if (input.value.trim() !== '') {
        input.classList.add(isValid ? 'input-valid' : 'input-invalid');
    }
}

function clearValidation(event) {
    const input = event.target;
    input.classList.remove('input-valid', 'input-invalid');
}

// Gestion des rôles
function setRole(role) {
    if (role === 'admin') {
        document.getElementById('roleModal').classList.add('hidden');
        document.getElementById('adminPasswordModal').classList.remove('hidden');
    } else {
        currentRole = role;
        document.getElementById('roleModal').classList.add('hidden');
        showInterface(role);
    }
}

function checkAdminPassword() {
    const password = document.getElementById('adminPassword').value;
    if (password === ADMIN_PASSWORD) {
        currentRole = 'admin';
        document.getElementById('adminPasswordModal').classList.add('hidden');
        showInterface('admin');
        document.getElementById('adminPassword').value = '';
    } else {
        offlineManager.showNotification('Mot de passe incorrect', 'error');
        document.getElementById('adminPassword').value = '';
        document.getElementById('adminPassword').focus();
    }
}

function closeAdminModal() {
    document.getElementById('adminPasswordModal').classList.add('hidden');
    document.getElementById('roleModal').classList.remove('hidden');
    document.getElementById('adminPassword').value = '';
}

function toggleRoleModal() {
    document.getElementById('roleModal').classList.remove('hidden');
}

function showInterface(role) {
    // Masquer toutes les interfaces
    document.getElementById('promotriceInterface').classList.add('hidden');
    document.getElementById('adminInterface').classList.add('hidden');
    
    // Afficher l'interface appropriée
    if (role === 'promotrice') {
        document.getElementById('promotriceInterface').classList.remove('hidden');
        document.getElementById('roleBtnText').textContent = 'Mode Admin';
        updatePromotriceStats();
    } else {
        document.getElementById('adminInterface').classList.remove('hidden');
        document.getElementById('roleBtnText').textContent = 'Mode Promotrice';
        updateAdminDashboard();
    }
    
    // Animation d'entrée
    const activeInterface = document.querySelector(`#${role}Interface`);
    if (activeInterface) {
        activeInterface.classList.add('animate-fade-in-up');
        setTimeout(() => {
            activeInterface.classList.remove('animate-fade-in-up');
        }, 600);
    }
}

// Gestion du formulaire promotrice
async function handlePromotriceFormSubmit(event) {
    event.preventDefault();
    
    const submitBtn = event.target.querySelector('button[type="submit"]');
    const originalText = submitBtn.innerHTML;
    
    try {
        // Afficher le loading
        submitBtn.innerHTML = '<span class="loading-spinner mr-2"></span>Enregistrement...';
        submitBtn.disabled = true;
        
        // Collecter les données du formulaire
        const formData = collectFormData();
        
        // Valider les données
        if (!validateFormData(formData)) {
            throw new Error('Données du formulaire invalides');
        }
        
        // Sauvegarder les données
        const success = storageManager.saveEntry(formData);
        
        if (success) {
            offlineManager.showNotification('Données enregistrées avec succès!', 'success');
            
            // Réinitialiser le formulaire
            event.target.reset();
            clearGadgetsInputs();
            
            // Mettre à jour les statistiques
            updatePromotriceStats();
            
            // Scroll vers le haut
            window.scrollTo({ top: 0, behavior: 'smooth' });
        } else {
            throw new Error('Erreur lors de la sauvegarde');
        }
        
    } catch (error) {
        console.error('Erreur lors de la soumission:', error);
        offlineManager.showNotification('Erreur lors de l\'enregistrement: ' + error.message, 'error');
    } finally {
        // Restaurer le bouton
        submitBtn.innerHTML = originalText;
        submitBtn.disabled = false;
    }
}

function collectFormData() {
    const formData = {
        nomPrenom: document.getElementById('nomPrenom').value.trim(),
        telephone: document.getElementById('telephone').value.trim(),
        magasin: document.getElementById('magasin').value.trim(),
        heureArrivee: document.getElementById('heureArrivee').value,
        heureDepart: document.getElementById('heureDepart').value,
        designation: document.getElementById('designation').value.trim(),
        stockDepart: parseInt(document.getElementById('stockDepart').value) || 0,
        stockVendu: parseInt(document.getElementById('stockVendu').value) || 0,
        stockRestant: parseInt(document.getElementById('stockRestant').value) || 0,
        personnesApprochees: parseInt(document.getElementById('personnesApprochees').value) || 0,
        personnesAchete: parseInt(document.getElementById('personnesAchete').value) || 0,
        tauxConversion: document.getElementById('tauxConversion').value,
        commentaires: document.getElementById('commentaires').value.trim(),
        gadgets: collectGadgetsData()
    };
    
    return formData;
}

function collectGadgetsData() {
    const gadgets = {};
    const gadgetInputs = document.querySelectorAll('.gadget-input');
    
    gadgetInputs.forEach(input => {
        const gadgetName = input.dataset.gadget;
        const quantity = parseInt(input.value) || 0;
        if (quantity > 0) {
            gadgets[gadgetName] = quantity;
        }
    });
    
    return gadgets;
}

function validateFormData(data) {
    const requiredFields = ['nomPrenom', 'telephone', 'magasin', 'heureArrivee', 'designation'];
    
    for (const field of requiredFields) {
        if (!data[field] || data[field] === '') {
            offlineManager.showNotification(`Le champ ${field} est requis`, 'warning');
            return false;
        }
    }
    
    if (data.stockDepart < 0 || data.stockVendu < 0) {
        offlineManager.showNotification('Les quantités ne peuvent pas être négatives', 'warning');
        return false;
    }
    
    if (data.stockVendu > data.stockDepart) {
        offlineManager.showNotification('Le stock vendu ne peut pas être supérieur au stock de départ', 'warning');
        return false;
    }
    
    if (data.personnesAchete > data.personnesApprochees) {
        offlineManager.showNotification('Le nombre de personnes ayant acheté ne peut pas être supérieur au nombre de personnes approchées', 'warning');
        return false;
    }
    
    return true;
}

function clearGadgetsInputs() {
    const gadgetInputs = document.querySelectorAll('.gadget-input');
    gadgetInputs.forEach(input => {
        input.value = '';
    });
}

// Calculs automatiques
function calculateStock() {
    const stockDepart = parseInt(document.getElementById('stockDepart').value) || 0;
    const stockVendu = parseInt(document.getElementById('stockVendu').value) || 0;
    const stockRestant = Math.max(0, stockDepart - stockVendu);
    
    document.getElementById('stockRestant').value = stockRestant;
}

function calculateConversion() {
    const personnesApprochees = parseInt(document.getElementById('personnesApprochees').value) || 0;
    const personnesAchete = parseInt(document.getElementById('personnesAchete').value) || 0;
    
    let tauxConversion = '0%';
    if (personnesApprochees > 0) {
        const taux = ((personnesAchete / personnesApprochees) * 100).toFixed(1);
        tauxConversion = taux + '%';
    }
    
    document.getElementById('tauxConversion').value = tauxConversion;
}

// Gestion des gadgets
function loadGadgets() {
    const gadgets = storageManager.getGadgets();
    if (gadgets.length === 0) {
        // Gadgets par défaut
        const defaultGadgets = ['Stylo', 'Porte-clés', 'Magnet', 'Autocollant', 'Brochure'];
        storageManager.saveGadgets(defaultGadgets);
    }
}

function updateGadgetsDisplay() {
    const gadgets = storageManager.getGadgets();
    const container = document.getElementById('gadgetsContainer');
    const adminList = document.getElementById('listeGadgets');
    
    if (container) {
        container.innerHTML = '';
        gadgets.forEach(gadget => {
            const gadgetDiv = document.createElement('div');
            gadgetDiv.className = 'flex items-center space-x-3';
            gadgetDiv.innerHTML = `
                <label class="flex-1 text-sm font-medium text-gray-700">${gadget}</label>
                <input type="number" min="0" class="gadget-input w-20 p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500" 
                       data-gadget="${gadget}" placeholder="0">
            `;
            container.appendChild(gadgetDiv);
        });
    }
    
    if (adminList) {
        adminList.innerHTML = '';
        gadgets.forEach(gadget => {
            const gadgetDiv = document.createElement('div');
            gadgetDiv.className = 'flex items-center justify-between p-3 bg-gray-50 rounded-lg';
            gadgetDiv.innerHTML = `
                <span class="font-medium text-gray-800">${gadget}</span>
                <button onclick="supprimerGadget('${gadget}')" class="text-red-500 hover:text-red-700 transition-colors">
                    <i class="fas fa-trash"></i>
                </button>
            `;
            adminList.appendChild(gadgetDiv);
        });
    }
}

function ajouterGadget() {
    const input = document.getElementById('nouveauGadget');
    const gadgetName = input.value.trim();
    
    if (!gadgetName) {
        offlineManager.showNotification('Veuillez saisir un nom de gadget', 'warning');
        return;
    }
    
    const gadgets = storageManager.getGadgets();
    
    if (gadgets.includes(gadgetName)) {
        offlineManager.showNotification('Ce gadget existe déjà', 'warning');
        return;
    }
    
    gadgets.push(gadgetName);
    storageManager.saveGadgets(gadgets);
    updateGadgetsDisplay();
    
    input.value = '';
    offlineManager.showNotification('Gadget ajouté avec succès', 'success');
}

function supprimerGadget(gadgetName) {
    if (!confirm(`Êtes-vous sûr de vouloir supprimer "${gadgetName}" ?`)) {
        return;
    }
    
    const gadgets = storageManager.getGadgets();
    const filteredGadgets = gadgets.filter(g => g !== gadgetName);
    
    storageManager.saveGadgets(filteredGadgets);
    updateGadgetsDisplay();
    
    offlineManager.showNotification('Gadget supprimé avec succès', 'success');
}

// Statistiques promotrice
function updatePromotriceStats() {
    const entries = storageManager.getEntries();
    
    if (entries.length === 0) {
        document.getElementById('totalVentes').textContent = '0';
        document.getElementById('moyenneConversion').textContent = '0%';
        document.getElementById('totalJours').textContent = '0';
        document.getElementById('totalGadgets').textContent = '0';
        return;
    }

    const totalVentes = entries.reduce((sum, entry) => sum + entry.stockVendu, 0);
    const totalApprochees = entries.reduce((sum, entry) => sum + entry.personnesApprochees, 0);
    const totalAchete = entries.reduce((sum, entry) => sum + entry.personnesAchete, 0);
    const moyenneConversion = totalApprochees > 0 ? ((totalAchete / totalApprochees) * 100).toFixed(1) : '0';
    
    let totalGadgets = 0;
    entries.forEach(entry => {
        if (entry.gadgets) {
            Object.values(entry.gadgets).forEach(qty => {
                totalGadgets += qty;
            });
        }
    });

    // Animation des nombres
    animateNumber('totalVentes', totalVentes);
    animateNumber('moyenneConversion', moyenneConversion, '%');
    animateNumber('totalJours', entries.length);
    animateNumber('totalGadgets', totalGadgets);
}

function animateNumber(elementId, targetValue, suffix = '') {
    const element = document.getElementById(elementId);
    if (!element) return;
    
    const startValue = parseInt(element.textContent) || 0;
    const duration = 1000;
    const startTime = performance.now();
    
    function updateNumber(currentTime) {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);
        
        const currentValue = Math.floor(startValue + (targetValue - startValue) * progress);
        element.textContent = currentValue + suffix;
        
        if (progress < 1) {
            requestAnimationFrame(updateNumber);
        }
    }
    
    requestAnimationFrame(updateNumber);
}

// Dashboard administrateur
function updateAdminDashboard() {
    const entries = storageManager.getEntries();
    
    if (entries.length === 0) {
        document.getElementById('adminTotalVentes').textContent = '0';
        document.getElementById('adminTotalPromotrices').textContent = '0';
        document.getElementById('adminMoyenneConversion').textContent = '0%';
        document.getElementById('adminTotalGadgets').textContent = '0';
        
        // Vider le tableau
        const tbody = document.getElementById('adminTableBody');
        if (tbody) tbody.innerHTML = '';
        
        return;
    }

    // Statistiques globales
    const totalVentes = entries.reduce((sum, entry) => sum + entry.stockVendu, 0);
    const totalApprochees = entries.reduce((sum, entry) => sum + entry.personnesApprochees, 0);
    const totalAchete = entries.reduce((sum, entry) => sum + entry.personnesAchete, 0);
    const moyenneConversion = totalApprochees > 0 ? ((totalAchete / totalApprochees) * 100).toFixed(1) : '0';
    
    const promotricesUniques = [...new Set(entries.map(entry => entry.nomPrenom))];
    
    let totalGadgets = 0;
    entries.forEach(entry => {
        if (entry.gadgets) {
            Object.values(entry.gadgets).forEach(qty => {
                totalGadgets += qty;
            });
        }
    });

    // Animation des statistiques
    animateNumber('adminTotalVentes', totalVentes);
    animateNumber('adminTotalPromotrices', promotricesUniques.length);
    animateNumber('adminMoyenneConversion', moyenneConversion, '%');
    animateNumber('adminTotalGadgets', totalGadgets);

    // Mettre à jour le tableau
    updatePromotricesTable(entries, promotricesUniques);

    // Mettre à jour le graphique
    updatePerformanceChart(entries, promotricesUniques);
}

function updatePromotricesTable(entries, promotricesUniques) {
    const tbody = document.getElementById('adminTableBody');
    if (!tbody) return;
    
    tbody.innerHTML = '';

    promotricesUniques.forEach((nom, index) => {
        const promotriceEntries = entries.filter(entry => entry.nomPrenom === nom);
        const totalVentes = promotriceEntries.reduce((sum, entry) => sum + entry.stockVendu, 0);
        const totalApprochees = promotriceEntries.reduce((sum, entry) => sum + entry.personnesApprochees, 0);
        const totalAchete = promotriceEntries.reduce((sum, entry) => sum + entry.personnesAchete, 0);
        const conversion = totalApprochees > 0 ? ((totalAchete / totalApprochees) * 100).toFixed(1) : '0';
        
        let totalGadgets = 0;
        promotriceEntries.forEach(entry => {
            if (entry.gadgets) {
                Object.values(entry.gadgets).forEach(qty => {
                    totalGadgets += qty;
                });
            }
        });

        const derniereMagasin = promotriceEntries[promotriceEntries.length - 1]?.magasin || '-';

        const row = document.createElement('tr');
        row.className = 'border-b border-gray-200 hover:bg-gray-50 transition-colors animate-fade-in-left';
        row.style.animationDelay = `${index * 0.1}s`;
        row.innerHTML = `
            <td class="px-4 py-3 font-medium text-gray-900">${nom}</td>
            <td class="px-4 py-3 text-gray-700">${totalVentes}</td>
            <td class="px-4 py-3 text-gray-700">${conversion}%</td>
            <td class="px-4 py-3 text-gray-700">${totalGadgets}</td>
            <td class="px-4 py-3 text-gray-700">${derniereMagasin}</td>
        `;
        tbody.appendChild(row);
    });
}

function updatePerformanceChart(entries, promotricesUniques) {
    const chartCanvas = document.getElementById('performanceChart');
    if (!chartCanvas) return;
    
    chartsManager.createPerformanceChart('performanceChart', entries, promotricesUniques);
}

// Installation PWA
let deferredPrompt;

function setupInstallPrompt() {
    window.addEventListener('beforeinstallprompt', (e) => {
        e.preventDefault();
        deferredPrompt = e;
        showInstallButton();
    });
    
    window.addEventListener('appinstalled', () => {
        offlineManager.showNotification('Application installée avec succès!', 'success');
        hideInstallButton();
    });
}

function showInstallButton() {
    // Créer le bouton d'installation s'il n'existe pas
    if (!document.getElementById('installBtn')) {
        const installBtn = document.createElement('button');
        installBtn.id = 'installBtn';
        installBtn.className = 'fixed bottom-4 left-4 bg-blue-600 text-white px-4 py-2 rounded-lg shadow-lg hover:bg-blue-700 transition-all z-50';
        installBtn.innerHTML = '<i class="fas fa-download mr-2"></i>Installer l\'app';
        installBtn.onclick = installApp;
        document.body.appendChild(installBtn);
    }
}

function hideInstallButton() {
    const installBtn = document.getElementById('installBtn');
    if (installBtn) {
        installBtn.remove();
    }
}

async function installApp() {
    if (!deferredPrompt) return;
    
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    
    if (outcome === 'accepted') {
        console.log('Installation acceptée');
    } else {
        console.log('Installation refusée');
    }
    
    deferredPrompt = null;
    hideInstallButton();
}

// Export/Import des données
function exportData() {
    try {
        const data = storageManager.exportData();
        if (!data) {
            throw new Error('Impossible d\'exporter les données');
        }
        
        const blob = new Blob([data], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        
        const a = document.createElement('a');
        a.href = url;
        a.download = `tracker-promotrices-${new Date().toISOString().split('T')[0]}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        
        URL.revokeObjectURL(url);
        offlineManager.showNotification('Données exportées avec succès', 'success');
        
    } catch (error) {
        console.error('Erreur lors de l\'export:', error);
        offlineManager.showNotification('Erreur lors de l\'export: ' + error.message, 'error');
    }
}

function importData() {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    
    input.onchange = function(event) {
        const file = event.target.files[0];
        if (!file) return;
        
        const reader = new FileReader();
        reader.onload = function(e) {
            try {
                const success = storageManager.importData(e.target.result);
                if (success) {
                    offlineManager.showNotification('Données importées avec succès', 'success');
                    
                    // Recharger les affichages
                    updateGadgetsDisplay();
                    updatePromotriceStats();
                    updateAdminDashboard();
                } else {
                    throw new Error('Format de fichier invalide');
                }
            } catch (error) {
                console.error('Erreur lors de l\'import:', error);
                offlineManager.showNotification('Erreur lors de l\'import: ' + error.message, 'error');
            }
        };
        
        reader.readAsText(file);
    };
    
    input.click();
}

// Utilitaires
function formatDate(date) {
    return new Date(date).toLocaleDateString('fr-FR', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });
}

function formatTime(time) {
    return new Date(`2000-01-01T${time}`).toLocaleTimeString('fr-FR', {
        hour: '2-digit',
        minute: '2-digit'
    });
}

// Gestion des erreurs globales
window.addEventListener('error', (event) => {
    console.error('Erreur JavaScript:', event.error);
    offlineManager.showNotification('Une erreur inattendue s\'est produite', 'error');
});

window.addEventListener('unhandledrejection', (event) => {
    console.error('Promise rejetée:', event.reason);
    offlineManager.showNotification('Une erreur inattendue s\'est produite', 'error');
});

// Fonctions globales pour compatibilité avec le HTML
window.setRole = setRole;
window.checkAdminPassword = checkAdminPassword;
window.closeAdminModal = closeAdminModal;
window.calculateStock = calculateStock;
window.calculateConversion = calculateConversion;
window.ajouterGadget = ajouterGadget;
window.supprimerGadget = supprimerGadget;
window.exportData = exportData;
window.importData = importData;

