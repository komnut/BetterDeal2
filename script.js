document.addEventListener('DOMContentLoaded', () => {
    const itemsContainer = document.getElementById('items-container');
    const addBtn = document.getElementById('add-btn');
    const removeBtn = document.getElementById('remove-btn');
    const clearBtn = document.getElementById('clear-btn');
    const resultText = document.getElementById('result-text');

    let itemCount = 2; // We start with A and B

    // Helper: update remove button appearance based on itemCount
    const updateRemoveBtnState = () => {
        if (itemCount > 2) {
            removeBtn.classList.remove('bg-brand-light');
            removeBtn.classList.add('bg-brand-dark');
            removeBtn.disabled = false;
        } else {
            removeBtn.classList.remove('bg-brand-dark');
            removeBtn.classList.add('bg-brand-light');
            removeBtn.disabled = true;
        }
    };

    // Helper: get alphabet character from index (0 -> A, 1 -> B)
    const getLetter = (index) => String.fromCharCode(65 + index);

    // Function to calculate and update UI
    const calculateBestDeal = () => {
        const itemRows = document.querySelectorAll('.item-row');
        let validItems = [];
        let anyEmpty = false;

        itemRows.forEach((row, index) => {
            const priceInput = row.querySelector('.price-input').value;
            const amountInput = row.querySelector('.amount-input').value;
            const label = row.querySelector('.row-label').textContent;

            // Reset highlight
            row.classList.remove('best-deal-highlight');

            if (!priceInput || !amountInput) {
                anyEmpty = true;
            }

            if (priceInput && amountInput && parseFloat(priceInput) > 0 && parseFloat(amountInput) > 0) {
                const price = parseFloat(priceInput);
                const amount = parseFloat(amountInput);
                const unitPrice = price / amount;

                validItems.push({
                    row: row,
                    label: label,
                    unitPrice: unitPrice
                });
            }
        });

        if (anyEmpty || validItems.length < itemRows.length) {
            resultText.textContent = 'Fill in all the fields';
            return;
        }

        if (validItems.length >= 2) {
            // Sort by unit price ascending
            validItems.sort((a, b) => a.unitPrice - b.unitPrice);

            const bestUnitPrice = validItems[0].unitPrice;

            // Highlight all best items
            const bestItems = validItems.filter(item => item.unitPrice === bestUnitPrice);
            bestItems.forEach(item => item.row.classList.add('best-deal-highlight'));

            if (bestItems.length === validItems.length) {
                resultText.textContent = 'All deals are equal!';
            } else if (bestItems.length > 1) {
                const labels = bestItems.map(item => item.label).join(' & ');
                resultText.textContent = `${labels} are the best deals! 🎉`;
            } else {
                resultText.textContent = `${bestItems[0].label} is the best deal! 🎉`;
            }
        }
    };

    // Attach event listeners to existing inputs
    const attachListeners = (row) => {
        const inputs = row.querySelectorAll('input');
        inputs.forEach(input => {
            input.addEventListener('input', calculateBestDeal);
        });
    };

    // Initialize existing rows
    document.querySelectorAll('.item-row').forEach(attachListeners);
    updateRemoveBtnState();

    // Handle Adding new items
    addBtn.addEventListener('click', () => {
        if (itemCount >= 26) return; // Limit to A-Z

        const newIndex = itemCount;
        const letter = getLetter(newIndex);
        
        const newRowHTML = `
            <div class="item-row grid grid-cols-[30px_1fr_1fr] gap-4 items-center transition-all duration-300 scale-95 opacity-0" data-id="${newIndex}">
                <div class="text-2xl font-bold text-brand-dark dark:text-slate-400 text-center uppercase row-label">${letter}</div>
                <div>
                    <input type="number" min="0" step="0.01" class="amount-input w-full bg-white dark:bg-[#2d3748] border-2 border-brand-light dark:border-slate-600 rounded-2xl px-4 py-3 text-center focus:outline-none focus:border-brand-dark dark:focus:border-slate-400 text-slate-700 dark:text-slate-200 font-medium text-xl transition-colors" placeholder="">
                </div>
                <div>
                    <input type="number" min="0" step="0.01" class="price-input w-full bg-white dark:bg-[#2d3748] border-2 border-brand-light dark:border-slate-600 rounded-2xl px-4 py-3 text-center focus:outline-none focus:border-brand-dark dark:focus:border-slate-400 text-slate-700 dark:text-slate-200 font-medium text-xl transition-colors" placeholder="">
                </div>
            </div>
        `;

        itemsContainer.insertAdjacentHTML('beforeend', newRowHTML);
        const newRow = itemsContainer.lastElementChild;

        // Trigger reflow for animation
        void newRow.offsetWidth;
        newRow.classList.remove('scale-95', 'opacity-0');
        newRow.classList.add('scale-100', 'opacity-100');

        attachListeners(newRow);
        itemCount++;
        updateRemoveBtnState();
        calculateBestDeal();
        
        newRow.scrollIntoView({ behavior: 'smooth', block: 'end' });
    });

    // Handle Removing items (removes the last one)
    removeBtn.addEventListener('click', () => {
        if (itemCount <= 2) return; // Keep at least 2
        
        itemCount--;
        updateRemoveBtnState();

        const itemRows = document.querySelectorAll('.item-row');
        const lastCard = itemRows[itemRows.length - 1];
        
        // Remove class immediately so it's ignored by next click or calculation
        lastCard.classList.remove('item-row');
        lastCard.classList.add('scale-95', 'opacity-0');
        
        // Recalculate immediately without the removed row
        calculateBestDeal();

        setTimeout(() => {
            lastCard.remove();
        }, 300);
    });

    // Clear Button Logic
    clearBtn.addEventListener('click', () => {
        // Remove extra cards beyond the first 2
        const allRows = document.querySelectorAll('.item-row');
        for (let i = 2; i < allRows.length; i++) {
            allRows[i].remove();
        }
        itemCount = 2;
        updateRemoveBtnState();

        document.querySelectorAll('input').forEach(input => {
            input.value = '';
        });
        document.querySelectorAll('.item-row').forEach(row => {
            row.classList.remove('best-deal-highlight');
        });
        resultText.textContent = 'Fill in all the fields';
    });

    // Theme Toggle Logic
    const themeBtn = document.getElementById('theme-btn');
    const iconSun = document.getElementById('icon-sun');
    const iconMoon = document.getElementById('icon-moon');

    const updateThemeIcon = (isDark) => {
        if (isDark) {
            iconSun.classList.add('hidden');
            iconMoon.classList.remove('hidden');
        } else {
            iconSun.classList.remove('hidden');
            iconMoon.classList.add('hidden');
        }
    };

    themeBtn.addEventListener('click', () => {
        const isDark = document.documentElement.classList.contains('dark');
        
        if (isDark) {
            document.documentElement.classList.remove('dark');
            localStorage.theme = 'light';
            updateThemeIcon(false);
        } else {
            document.documentElement.classList.add('dark');
            localStorage.theme = 'dark';
            updateThemeIcon(true);
        }
    });

    // Initial load
    if (localStorage.theme === 'dark' || (!('theme' in localStorage) && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
        document.documentElement.classList.add('dark');
        updateThemeIcon(true);
    } else {
        updateThemeIcon(false);
    }
});
