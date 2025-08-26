// Gestion du mode hors ligne
class OfflineManager {
    constructor() {
        this.isOnline = navigator.onLine;
        this.statusElement = null;
        this.init();
    }

    init() {
        // Écouter les changements de statut de connexion
        window.addEventListener('online', () => this.handleOnline());
        window.addEventListener('offline', () => this.handleOffline());
        
        // Créer l'indicateur de statut
        this.createStatusIndicator();
        
        // Mettre à jour le statut initial
        this.updateStatus();
    }

    createStatusIndicator() {
        // Créer l'élément de statut de connexion
        this.statusElement = document.createElement('div');
        this.statusElement.id = 'connection-status';
        this.statusElement.className = 'fixed top-0 left-0 right-0 z-50 text-center py-2 text-sm font-medium transition-transform duration-300 transform -translate-y-full';
        
        document.body.appendChild(this.statusElement);
    }

    handleOnline() {
        this.isOnline = true;
        this.updateStatus();
        console.log('Connexion rétablie');
        
        // Tenter une synchronisation
        this.attemptSync();
    }

    handleOffline() {
        this.isOnline = false;
        this.updateStatus();
        console.log('Connexion perdue - Mode hors ligne activé');
    }

    updateStatus() {
        if (!this.statusElement) return;

        if (this.isOnline) {
            this.statusElement.className = 'fixed top-0 left-0 right-0 z-50 text-center py-2 text-sm font-medium transition-transform duration-300 transform -translate-y-full bg-green-500 text-white';
            this.statusElement.innerHTML = '<i class="fas fa-wifi mr-2"></i>Connexion rétablie';
            
            // Masquer après 3 secondes
            setTimeout(() => {
                this.statusElement.classList.add('-translate-y-full');
            }, 3000);
        } else {
            this.statusElement.className = 'fixed top-0 left-0 right-0 z-50 text-center py-2 text-sm font-medium transition-transform duration-300 transform translate-y-0 bg-orange-500 text-white';
            this.statusElement.innerHTML = '<i class="fas fa-wifi-slash mr-2"></i>Mode hors ligne - Vos données sont sauvegardées localement';
        }
    }

    async attemptSync() {
        if (!this.isOnline) return;

        try {
            // Enregistrer pour la synchronisation en arrière-plan
            if ('serviceWorker' in navigator && 'sync' in window.ServiceWorkerRegistration.prototype) {
                const registration = await navigator.serviceWorker.ready;
                await registration.sync.register('background-sync');
                console.log('Synchronisation en arrière-plan programmée');
            }
        } catch (error) {
            console.error('Erreur lors de la programmation de la synchronisation:', error);
        }
    }

    // Vérifier si une fonctionnalité nécessite une connexion
    requiresConnection(feature) {
        const onlineFeatures = ['export-cloud', 'import-cloud', 'sync'];
        return onlineFeatures.includes(feature);
    }

    // Afficher un message d'erreur pour les fonctionnalités nécessitant une connexion
    showOfflineMessage(feature) {
        const message = `Cette fonctionnalité (${feature}) nécessite une connexion internet.`;
        this.showNotification(message, 'warning');
    }

    // Système de notifications
    showNotification(message, type = 'info') {
        const notification = document.createElement('div');
        notification.className = `fixed bottom-4 right-4 z-50 p-4 rounded-lg shadow-lg max-w-sm transition-all duration-300 transform translate-x-full`;
        
        const colors = {
            info: 'bg-blue-500 text-white',
            success: 'bg-green-500 text-white',
            warning: 'bg-orange-500 text-white',
            error: 'bg-red-500 text-white'
        };
        
        const icons = {
            info: 'fa-info-circle',
            success: 'fa-check-circle',
            warning: 'fa-exclamation-triangle',
            error: 'fa-times-circle'
        };
        
        notification.className += ` ${colors[type]}`;
        notification.innerHTML = `
            <div class="flex items-start">
                <i class="fas ${icons[type]} mr-3 mt-1"></i>
                <div class="flex-1">
                    <p class="text-sm">${message}</p>
                </div>
                <button onclick="this.parentElement.parentElement.remove()" class="ml-2 text-white hover:text-gray-200">
                    <i class="fas fa-times"></i>
                </button>
            </div>
        `;
        
        document.body.appendChild(notification);
        
        // Animation d'entrée
        setTimeout(() => {
            notification.classList.remove('translate-x-full');
        }, 100);
        
        // Suppression automatique après 5 secondes
        setTimeout(() => {
            notification.classList.add('translate-x-full');
            setTimeout(() => {
                if (notification.parentElement) {
                    notification.remove();
                }
            }, 300);
        }, 5000);
    }

    // Obtenir le statut de connexion
    getConnectionStatus() {
        return {
            online: this.isOnline,
            effectiveType: navigator.connection?.effectiveType || 'unknown',
            downlink: navigator.connection?.downlink || 0,
            rtt: navigator.connection?.rtt || 0
        };
    }
}

// Instance globale
const offlineManager = new OfflineManager();

