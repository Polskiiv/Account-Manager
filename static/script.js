class AccountManager {
    constructor() {
        this.accounts = [];
        this.currentEditingId = null;
        this.init();
    }

    init() {
        this.attachEventListeners();
        this.loadAccounts();
    }

    attachEventListeners() {
        // Modal controls
        document.getElementById('addAccountBtn').addEventListener('click', () => this.openAddModal());
        document.getElementById('closeModalBtn').addEventListener('click', () => this.closeModal());
        document.getElementById('cancelBtn').addEventListener('click', () => this.closeModal());
        document.getElementById('accountForm').addEventListener('submit', (e) => this.handleFormSubmit(e));

        // Search
        document.getElementById('searchInput').addEventListener('input', (e) => this.handleSearch(e.target.value));

        // Sort
        document.getElementById('sortSelect').addEventListener('change', (e) => this.handleSort(e.target.value));

        // Toggle password
        document.getElementById('togglePasswordBtn').addEventListener('click', () => this.togglePasswordVisibility());

        // Modal close on background click
        document.getElementById('accountModal').addEventListener('click', (e) => {
            if (e.target.id === 'accountModal') {
                this.closeModal();
            }
        });

        // Context menu close on click
        document.addEventListener('click', () => this.closeContextMenu());
    }

    async loadAccounts() {
        try {
            const response = await fetch('/api/accounts');
            const data = await response.json();

            if (data.success) {
                this.accounts = data.accounts;
                this.displayAccounts(this.accounts);
            } else {
                this.showToast(data.message, 'error');
            }
        } catch (error) {
            console.error('Error loading accounts:', error);
            this.showToast('Błąd podczas ładowania kont', 'error');
        }
    }

    displayAccounts(accounts) {
        const grid = document.getElementById('accountsGrid');

        if (accounts.length === 0) {
            grid.innerHTML = `
                <div class="empty-state">
                    <div class="empty-icon">📭</div>
                    <p>Brak zapisanych kont. Dodaj pierwsze konto!</p>
                </div>
            `;
            return;
        }

        grid.innerHTML = accounts.map(account => this.createAccountCard(account)).join('');

        // Attach event listeners to cards
        document.querySelectorAll('.account-card').forEach((card, index) => {
            const accountId = accounts[index].id;
            card.querySelector('.account-menu-btn').addEventListener('click', (e) => {
                e.stopPropagation();
                this.showContextMenu(e, accountId);
            });
        });
    }

    createAccountCard(account) {
        const date = new Date(account.created_at).toLocaleDateString('pl-PL');
        return `
            <div class="account-card" data-id="${account.id}">
                <div class="account-card-header">
                    <div class="account-card-title">${this.escapeHtml(account.name)}</div>
                    <button class="account-menu-btn">⋯</button>
                </div>
                <div class="account-card-body">
                    <div class="account-info-item">
                        <span class="account-label">Email:</span>
                        <span class="account-value">${this.escapeHtml(account.email)}</span>
                    </div>
                    ${account.notes ? `
                        <div class="account-info-item">
                            <span class="account-label">Notatki:</span>
                            <span class="account-value">${this.escapeHtml(account.notes)}</span>
                        </div>
                    ` : ''}
                    <div class="account-info-item">
                        <span class="account-label">Data:</span>
                        <span class="account-value">${date}</span>
                    </div>
                </div>
            </div>
        `;
    }

    showContextMenu(e, accountId) {
        const menu = document.getElementById('contextMenu');
        menu.style.left = e.clientX + 'px';
        menu.style.top = e.clientY + 'px';
        menu.classList.add('active');

        // Attach action listeners
        document.querySelectorAll('.context-item').forEach(item => {
            item.onclick = () => this.handleContextAction(item.dataset.action, accountId);
        });
    }

    closeContextMenu() {
        document.getElementById('contextMenu').classList.remove('active');
    }

    async handleContextAction(action, accountId) {
        this.closeContextMenu();

        switch (action) {
            case 'edit':
                await this.openEditModal(accountId);
                break;
            case 'copy-email':
                await this.copyToClipboard(accountId, 'email');
                break;
            case 'copy-password':
                await this.copyToClipboard(accountId, 'password');
                break;
            case 'show-password':
                await this.showPassword(accountId);
                break;
            case 'delete':
                await this.deleteAccount(accountId);
                break;
        }
    }

    async copyToClipboard(accountId, field) {
        try {
            const response = await fetch(`/api/accounts/${accountId}`);
            const data = await response.json();

            if (data.success) {
                const value = data.account[field];
                navigator.clipboard.writeText(value);

                const fieldName = field === 'email' ? 'Login' : 'Hasło';
                this.showToast(`${fieldName} skopiowany do schowka`, 'success');
            }
        } catch (error) {
            this.showToast('Błąd podczas kopiowania', 'error');
        }
    }

    async showPassword(accountId) {
        try {
            const response = await fetch(`/api/accounts/${accountId}`);
            const data = await response.json();

            if (data.success) {
                const password = data.account.password;
                alert(`Hasło dla ${data.account.name}:\n${password}`);
            }
        } catch (error) {
            this.showToast('Błąd podczas pobierania hasła', 'error');
        }
    }

    openAddModal() {
        this.currentEditingId = null;
        document.getElementById('modalTitle').textContent = 'Dodaj Nowe Konto';
        document.getElementById('accountForm').reset();
        document.getElementById('accountModal').classList.add('active');
    }

    async openEditModal(accountId) {
        try {
            const response = await fetch(`/api/accounts/${accountId}`);
            const data = await response.json();

            if (data.success) {
                const account = data.account;
                this.currentEditingId = accountId;
                document.getElementById('modalTitle').textContent = 'Edytuj Konto';
                document.getElementById('accountName').value = account.name;
                document.getElementById('accountEmail').value = account.email;
                document.getElementById('accountPassword').value = account.password;
                document.getElementById('accountNotes').value = account.notes || '';
                document.getElementById('accountModal').classList.add('active');
            }
        } catch (error) {
            this.showToast('Błąd podczas otwierania konta', 'error');
        }
    }

    closeModal() {
        document.getElementById('accountModal').classList.remove('active');
        document.getElementById('accountForm').reset();
        this.currentEditingId = null;
    }

    async handleFormSubmit(e) {
        e.preventDefault();

        const name = document.getElementById('accountName').value.trim();
        const email = document.getElementById('accountEmail').value.trim();
        const password = document.getElementById('accountPassword').value;
        const notes = document.getElementById('accountNotes').value.trim();

        if (!name || !email || !password) {
            this.showToast('Uzupełnij wszystkie wymagane pola', 'error');
            return;
        }

        const accountData = { name, email, password, notes };

        try {
            let response;
            if (this.currentEditingId) {
                response = await fetch(`/api/accounts/${this.currentEditingId}`, {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(accountData)
                });
            } else {
                response = await fetch('/api/accounts', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(accountData)
                });
            }

            const data = await response.json();

            if (data.success) {
                this.showToast(data.message, 'success');
                this.closeModal();
                this.loadAccounts();
            } else {
                this.showToast(data.message, 'error');
            }
        } catch (error) {
            this.showToast('Błąd podczas zapisywania konta', 'error');
        }
    }

    async deleteAccount(accountId) {
        if (!confirm('Czy na pewno chcesz usunąć to konto?')) {
            return;
        }

        try {
            const response = await fetch(`/api/accounts/${accountId}`, {
                method: 'DELETE'
            });

            const data = await response.json();

            if (data.success) {
                this.showToast(data.message, 'success');
                this.loadAccounts();
            } else {
                this.showToast(data.message, 'error');
            }
        } catch (error) {
            this.showToast('Błąd podczas usuwania konta', 'error');
        }
    }

    async handleSearch(query) {
        if (!query) {
            this.displayAccounts(this.accounts);
            return;
        }

        try {
            const response = await fetch(`/api/search?q=${encodeURIComponent(query)}`);
            const data = await response.json();

            if (data.success) {
                this.displayAccounts(data.accounts);
            }
        } catch (error) {
            console.error('Error searching:', error);
        }
    }

    handleSort(sortBy) {
        const sorted = [...this.accounts];

        switch (sortBy) {
            case 'name-asc':
                sorted.sort((a, b) => a.name.localeCompare(b.name, 'pl'));
                break;
            case 'name-desc':
                sorted.sort((a, b) => b.name.localeCompare(a.name, 'pl'));
                break;
            case 'date-new':
                sorted.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
                break;
            case 'date-old':
                sorted.sort((a, b) => new Date(a.created_at) - new Date(b.created_at));
                break;
        }

        this.displayAccounts(sorted);
    }

    togglePasswordVisibility() {
        const input = document.getElementById('accountPassword');
        const btn = document.getElementById('togglePasswordBtn');

        if (input.type === 'password') {
            input.type = 'text';
            btn.textContent = '👁️‍🗨️';
        } else {
            input.type = 'password';
            btn.textContent = '👁️';
        }
    }

    showToast(message, type = 'info') {
        const toast = document.getElementById('toast');
        toast.textContent = message;
        toast.className = `toast show ${type}`;

        setTimeout(() => {
            toast.classList.remove('show');
        }, 3000);
    }

    escapeHtml(text) {
        const map = {
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#039;'
        };
        return text.replace(/[&<>"']/g, m => map[m]);
    }
}

// Initialize app when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    new AccountManager();
});
