// Gestion du stockage local avec sauvegarde et restauration
class StorageManager {
    constructor() {
        this.storageKeys = {
            entries: 'promotriceEntries',
            gadgets: 'gadgetsList',
            settings: 'appSettings'
        };
    }

    // Sauvegarder une entrée de promotrice
    saveEntry(entry) {
        try {
            const entries = this.getEntries();
            entry.id = Date.now().toString();
            entry.timestamp = new Date().toISOString();
            entries.push(entry);
            localStorage.setItem(this.storageKeys.entries, JSON.stringify(entries));
            return true;
        } catch (error) {
            console.error('Erreur lors de la sauvegarde:', error);
            return false;
        }
    }

    // Récupérer toutes les entrées
    getEntries() {
        try {
            return JSON.parse(localStorage.getItem(this.storageKeys.entries) || '[]');
        } catch (error) {
            console.error('Erreur lors de la récupération des entrées:', error);
            return [];
        }
    }

    // Récupérer les entrées d'une promotrice spécifique
    getEntriesByName(name) {
        return this.getEntries().filter(entry => entry.nomPrenom === name);
    }

    // Supprimer une entrée
    deleteEntry(id) {
        try {
            const entries = this.getEntries();
            const filteredEntries = entries.filter(entry => entry.id !== id);
            localStorage.setItem(this.storageKeys.entries, JSON.stringify(filteredEntries));
            return true;
        } catch (error) {
            console.error('Erreur lors de la suppression:', error);
            return false;
        }
    }

    // Gestion des gadgets
    saveGadgets(gadgets) {
        try {
            localStorage.setItem(this.storageKeys.gadgets, JSON.stringify(gadgets));
            return true;
        } catch (error) {
            console.error('Erreur lors de la sauvegarde des gadgets:', error);
            return false;
        }
    }

    getGadgets() {
        try {
            return JSON.parse(localStorage.getItem(this.storageKeys.gadgets) || '[]');
        } catch (error) {
            console.error('Erreur lors de la récupération des gadgets:', error);
            return [];
        }
    }

    // Export des données
    exportData() {
        try {
            const data = {
                entries: this.getEntries(),
                gadgets: this.getGadgets(),
                exportDate: new Date().toISOString(),
                version: '1.0'
            };
            return JSON.stringify(data, null, 2);
        } catch (error) {
            console.error('Erreur lors de l\'export:', error);
            return null;
        }
    }

    // Import des données
    importData(jsonData) {
        try {
            const data = JSON.parse(jsonData);
            
            if (data.entries) {
                localStorage.setItem(this.storageKeys.entries, JSON.stringify(data.entries));
            }
            
            if (data.gadgets) {
                localStorage.setItem(this.storageKeys.gadgets, JSON.stringify(data.gadgets));
            }
            
            return true;
        } catch (error) {
            console.error('Erreur lors de l\'import:', error);
            return false;
        }
    }

    // Vider toutes les données
    clearAllData() {
        try {
            Object.values(this.storageKeys).forEach(key => {
                localStorage.removeItem(key);
            });
            return true;
        } catch (error) {
            console.error('Erreur lors de la suppression des données:', error);
            return false;
        }
    }

    // Obtenir la taille des données stockées
    getStorageSize() {
        let total = 0;
        Object.values(this.storageKeys).forEach(key => {
            const item = localStorage.getItem(key);
            if (item) {
                total += item.length;
            }
        });
        return total;
    }

    // Vérifier l'espace de stockage disponible
    checkStorageQuota() {
        if ('storage' in navigator && 'estimate' in navigator.storage) {
            return navigator.storage.estimate();
        }
        return Promise.resolve({ quota: 0, usage: 0 });
    }
}

// Instance globale
const storageManager = new StorageManager();

