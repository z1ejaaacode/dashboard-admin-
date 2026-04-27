document.addEventListener('DOMContentLoaded', () => {
    const tableBody = document.getElementById('orderTableBody');
    const totalOrdersEl = document.getElementById('totalOrders');
    const pendingOrdersEl = document.getElementById('pendingOrders');
    const totalRevenueEl = document.getElementById('totalRevenue');
    const searchInput = document.getElementById('searchInput');

    function formatRp(num) {
        return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(num);
    }

    // Ambil data dari Firebase
    function fetchOrders() {
        db.ref('orders').on('value', (snapshot) => {
            const data = snapshot.val();
            tableBody.innerHTML = '';
            
            let total = 0;
            let pending = 0;
            let omzet = 0;

            if (!data) {
                tableBody.innerHTML = '<tr><td colspan="6" class="msg">Belum ada pesanan masuk.</td></tr>';
                return;
            }

            // Urutkan dari yang terbaru
            const keys = Object.keys(data).reverse();
            
            keys.forEach(key => {
                const order = data[key];
                total++;
                if(order.status === 'Pending') pending++;
                omzet += parseInt(order.total || 0);

                const row = document.createElement('tr');
                row.innerHTML = `
                    <td>
                        <span class="inv-code">${order.invoice}</span>
                        <span class="inv-date">${order.tanggal}</span>
                    </td>
                    <td>${order.layanan}</td>
                    <td><strong>${order.target}</strong></td>
                    <td>${formatRp(order.total)}</td>
                    <td><span class="badge badge-${order.status.toLowerCase()}">${order.status}</span></td>
                    <td>
                        <button class="btn-action" onclick="changeStatus('${key}', 'Success')"><i class="fas fa-check"></i></button>
                        <button class="btn-action btn-delete" onclick="removeOrder('${key}')"><i class="fas fa-trash"></i></button>
                    </td>
                `;
                tableBody.appendChild(row);
            });

            totalOrdersEl.innerText = total;
            pendingOrdersEl.innerText = pending;
            totalRevenueEl.innerText = formatRp(omzet);
        });
    }

    // Fitur Search
    searchInput.addEventListener('input', (e) => {
        const val = e.target.value.toLowerCase();
        const rows = tableBody.getElementsByTagName('tr');
        for (let row of rows) {
            row.style.display = row.innerText.toLowerCase().includes(val) ? '' : 'none';
        }
    });

    fetchOrders();
});

// Fungsi Global untuk Tombol
function changeStatus(id, status) {
    if(confirm(`Ubah pesanan ${id} menjadi ${status}?`)) {
        db.ref('orders/' + id).update({ status: status });
    }
}

function removeOrder(id) {
    if(confirm(`Hapus permanen pesanan ${id}?`)) {
        db.ref('orders/' + id).remove();
    }
}
