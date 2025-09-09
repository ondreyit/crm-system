// CRM System JavaScript
class CRMSystem {
    constructor() {
        this.config = {
            // URL вашего Google Apps Script веб-приложения
            WEB_APP_URL: 'https://script.google.com/macros/s/AKfycbyFOrHba75qB9awigU9RTG8OzYE1ZbSPcjP_I2N1D39vC9WNfTz5gjCRcg9Tquc8mqlCw/exec'
        };
        
        this.demoMode = false; // Отключен для работы с Google Sheets
        
        this.init();
    }
    
    init() {
        this.bindEvents();
        this.checkConfiguration();
    }
    
    bindEvents() {
        // Кнопка добавления лида
        document.getElementById('addLeadBtn').addEventListener('click', () => {
            this.openModal();
        });
        
        // Закрытие модального окна
        document.getElementById('closeModal').addEventListener('click', () => {
            this.closeModal();
        });
        
        document.getElementById('cancelBtn').addEventListener('click', () => {
            this.closeModal();
        });
        
        // Закрытие по клику вне модального окна
        document.getElementById('leadModal').addEventListener('click', (e) => {
            if (e.target.id === 'leadModal') {
                this.closeModal();
            }
        });
        
        // Обработка отправки формы
        document.getElementById('leadForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleFormSubmit();
        });
        
        // Закрытие по клавише Escape
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && this.isModalOpen()) {
                this.closeModal();
            }
        });
    }
    
    openModal() {
        document.getElementById('leadModal').style.display = 'block';
        document.body.style.overflow = 'hidden';
        
        // Фокус на первое поле
        setTimeout(() => {
            document.getElementById('companyName').focus();
        }, 100);
    }
    
    closeModal() {
        document.getElementById('leadModal').style.display = 'none';
        document.body.style.overflow = 'auto';
        this.resetForm();
    }
    
    isModalOpen() {
        return document.getElementById('leadModal').style.display === 'block';
    }
    
    resetForm() {
        document.getElementById('leadForm').reset();
    }
    
    async handleFormSubmit() {
        const formData = this.getFormData();
        
        if (!this.validateForm(formData)) {
            return;
        }
        
        try {
            this.showNotification('Сохранение лида...', 'info');
            
            const result = await this.saveLead(formData);
            
            if (result.success) {
                this.showNotification(result.message, 'success');
                this.closeModal();
            } else {
                this.showNotification(result.message, 'error');
            }
            
        } catch (error) {
            console.error('Ошибка при сохранении лида:', error);
            this.showNotification('Произошла ошибка при сохранении лида', 'error');
        }
    }
    
    getFormData() {
        return {
            companyName: document.getElementById('companyName').value.trim(),
            contactPerson: document.getElementById('contactPerson').value.trim(),
            email: document.getElementById('email').value.trim(),
            phone: document.getElementById('phone').value.trim(),
            source: document.getElementById('source').value,
            status: document.getElementById('status').value,
            value: document.getElementById('value').value,
            notes: document.getElementById('notes').value.trim()
        };
    }
    
    validateForm(data) {
        if (!data.companyName) {
            this.showNotification('Введите название компании', 'error');
            document.getElementById('companyName').focus();
            return false;
        }
        
        if (!data.contactPerson) {
            this.showNotification('Введите контактное лицо', 'error');
            document.getElementById('contactPerson').focus();
            return false;
        }
        
        if (!data.email) {
            this.showNotification('Введите email', 'error');
            document.getElementById('email').focus();
            return false;
        }
        
        if (!this.isValidEmail(data.email)) {
            this.showNotification('Введите корректный email', 'error');
            document.getElementById('email').focus();
            return false;
        }
        
        return true;
    }
    
    isValidEmail(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    }
    
    async saveLead(data) {
        if (this.demoMode) {
            return this.saveToDemo(data);
        } else {
            return this.saveToGoogleSheets(data);
        }
    }
    
    saveToDemo(data) {
        return new Promise((resolve) => {
            setTimeout(() => {
                // Сохраняем в localStorage для демонстрации
                const leads = JSON.parse(localStorage.getItem('crmLeads') || '[]');
                const newLead = {
                    id: Date.now(),
                    ...data,
                    createdDate: new Date().toLocaleDateString('ru-RU'),
                    createdTime: new Date().toLocaleTimeString('ru-RU')
                };
                leads.push(newLead);
                localStorage.setItem('crmLeads', JSON.stringify(leads));
                
                resolve({
                    success: true,
                    message: 'Лид успешно добавлен! (Демо-режим)',
                    leadId: newLead.id
                });
            }, 1000);
        });
    }
    
    async saveToGoogleSheets(data) {
        try {
            const params = new URLSearchParams({
                companyName: data.companyName,
                contactPerson: data.contactPerson,
                email: data.email,
                phone: data.phone || '',
                source: data.source || '',
                status: data.status || 'Новый',
                value: data.value || '',
                notes: data.notes || ''
            });
            
            const response = await fetch(`${this.config.WEB_APP_URL}?${params}`, {
                method: 'GET',
                mode: 'cors'
            });
            
            if (!response.ok) {
                throw new Error(`Ошибка сервера: ${response.status} ${response.statusText}`);
            }
            
            const result = await response.json();
            
            if (!result.success) {
                throw new Error(result.message || 'Неизвестная ошибка');
            }
            
            return result;
            
        } catch (error) {
            console.error('Ошибка при отправке данных:', error);
            throw new Error(`Не удалось сохранить лида: ${error.message}`);
        }
    }
    
    showNotification(message, type = 'info') {
        const notification = document.getElementById('notification');
        notification.textContent = message;
        notification.className = `notification ${type}`;
        notification.classList.add('show');
        
        // Автоматически скрываем через 5 секунд
        setTimeout(() => {
            notification.classList.remove('show');
        }, 5000);
    }
    
    checkConfiguration() {
        if (this.config.WEB_APP_URL === 'YOUR_WEB_APP_URL_HERE') {
            console.warn('Не настроен URL для Google Apps Script. Работает в демо-режиме.');
        }
    }
}

// Инициализация системы при загрузке страницы
document.addEventListener('DOMContentLoaded', () => {
    new CRMSystem();
});
