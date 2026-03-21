export function renderProductos() {
    return `
        <div class="product-header">
            <h3><i class="fas fa-box-open"></i> Gestión de Productos</h3>
            <div class="header-actions">
                <button class="btn-primary" id="btnNuevoProducto"><i class="fas fa-plus"></i> Nuevo Producto</button>
            </div>
        </div>

        <div class="filters-container mt-15 mb-15">
            <div class="search-bar">
                <i class="fas fa-search"></i>
                <input type="text" id="productSearchInput" placeholder="Buscar por nombre o código...">
            </div>
        </div>

        <div id="productsLoading" class="loading-container text-center" style="display: flex; flex-direction: column; align-items: center; padding: 50px;">
            <i class="fas fa-circle-notch fa-spin" style="font-size: 3rem; color: var(--primary);"></i>
            <p style="margin-top: 15px; color: var(--text-muted);">Cargando productos...</p>
        </div>

        <div id="productsContainer" class="products-grid"></div>
        
        <button class="fab" id="fabNuevoProducto">
            <i class="fas fa-plus"></i>
        </button>

        <div id="productModal" class="modal">
            <div class="modal-content" style="max-width: 600px;">
                <span class="close-modal" style="float: right; cursor: pointer; font-size: 1.5rem;">&times;</span>
                <h3 id="modalTitle">Nuevo Producto</h3>
                <form id="productForm">
                    <input type="hidden" id="prodId">
                    <div class="form-group mb-15">
                        <label for="prodNombre">Nombre del Producto *</label>
                        <input type="text" id="prodNombre" class="form-control" required maxlength="120">
                    </div>
                    <div class="form-group mb-15">
                        <label for="prodDescripcion">Descripción</label>
                        <textarea id="prodDescripcion" class="form-control" rows="2"></textarea>
                    </div>
                    <div class="form-row" style="display: flex; gap: 15px; margin-bottom: 15px;">
                        <div class="form-group" style="flex: 1;">
                            <label for="prodCodigo">Código *</label>
                            <input type="text" id="prodCodigo" class="form-control" required maxlength="50">
                        </div>
                        <div class="form-group" style="flex: 1;">
                            <label for="prodCategoria">Categoría</label>
                            <input type="text" id="prodCategoria" class="form-control" list="categoriasList" maxlength="100">
                            <datalist id="categoriasList">
                                <option value="Automotriz">
                                <option value="Repuestos">
                                <option value="Herramientas">
                            </datalist>
                        </div>
                    </div>
                    <div class="form-row" style="display: flex; gap: 15px; margin-bottom: 15px;">
                        <div class="form-group" style="flex: 1;">
                            <label for="prodPrecio">Precio *</label>
                            <input type="number" id="prodPrecio" class="form-control" min="0" step="0.01" required>
                        </div>
                        <div class="form-group" style="flex: 1;">
                            <label for="prodEstado">Estado</label>
                            <select id="prodEstado" class="form-select">
                                <option value="ACTIVO">Activo</option>
                                <option value="INACTIVO">Inactivo</option>
                            </select>
                        </div>
                    </div>
                    <div class="form-row" style="display: flex; gap: 15px; margin-bottom: 15px;">
                        <div class="form-group" style="flex: 1;">
                            <label for="prodStock">Stock Actual</label>
                            <input type="number" id="prodStock" class="form-control" min="0" value="0">
                        </div>
                        <div class="form-group" style="flex: 1;">
                            <label for="prodStockMin">Stock Mínimo</label>
                            <input type="number" id="prodStockMin" class="form-control" min="0" value="5">
                        </div>
                        <div class="form-group" style="flex: 1;">
                            <label for="prodUnidad">Unidad de Medida</label>
                            <select id="prodUnidad" class="form-select">
                                <option value="UNIDAD">Unidad</option>
                                <option value="LITRO">Litro</option>
                                <option value="GALON">Galón</option>
                                <option value="CAJA">Caja</option>
                                <option value="KG">Kilogramo</option>
                            </select>
                        </div>
                    </div>
                    <div class="form-actions text-right mt-20" style="display: flex; justify-content: flex-end; gap: 10px; margin-top: 20px;">
                        <button type="button" class="btn-secondary btn-cancelar" style="background: #e9ecef; border: none; padding: 10px 20px; border-radius: 8px; cursor: pointer;">Cancelar</button>
                        <button type="submit" class="btn-primary">Guardar Producto</button>
                    </div>
                </form>
            </div>
        </div>
    `;
}

export async function initProductos() {
    setupEventListeners();
    await fetchProducts();
}

function setupEventListeners() {
    document.getElementById('btnNuevoProducto')?.addEventListener('click', () => openProductModal());
    document.getElementById('fabNuevoProducto')?.addEventListener('click', () => openProductModal());
    document.getElementById('productSearchInput')?.addEventListener('keyup', filterProducts);
    document.querySelector('.close-modal')?.addEventListener('click', closeProductModal);
    document.querySelector('.btn-cancelar')?.addEventListener('click', closeProductModal);
    document.getElementById('productForm')?.addEventListener('submit', saveProduct);
    
    // Sidebar Toggle for Mobile
    const sidebar = document.querySelector('.sidebar');
    const toggle = document.getElementById('sidebarToggle');
    toggle?.addEventListener('click', (e) => {
        e.stopPropagation();
        sidebar?.classList.toggle('active');
    });

    document.addEventListener('click', (e) => {
        if (!sidebar?.contains(e.target) && sidebar?.classList.contains('active')) {
            sidebar?.classList.remove('active');
        }
    });
}

async function fetchProducts() {
    try {
        const response = await fetch('api/productos');
        const data = await response.json();
        window.allProducts = data.productos || [];
        renderProductsList(window.allProducts);
        document.getElementById('productsLoading').style.display = 'none';
    } catch (error) {
        document.getElementById('productsLoading').innerHTML = `
            <i class="fas fa-exclamation-triangle" style="color: var(--danger); font-size: 2rem;"></i>
            <p style="color: var(--danger); margin-top: 10px;">Error al cargar productos: ${error.message}</p>
            <button class="btn-primary mt-10" id="btnReintentar" style="margin-top: 10px;"><i class="fas fa-sync"></i> Reintentar</button>
        `;
        document.getElementById('btnReintentar')?.addEventListener('click', () => initProductos());
    }
}

function renderProductsList(products) {
    const container = document.getElementById('productsContainer');
    if (!container) return;

    container.innerHTML = products.length === 0
        ? '<div style="grid-column: 1/-1; text-align: center; color: var(--text-muted); padding: 40px;">No se encontraron productos.</div>'
        : '';

    products.forEach(product => {
        const id = product.idProducto || 'N/A';
        const nombre = product.nombreProducto || 'Sin nombre';
        const codigo = product.codigoProducto || 'S/C';
        const precio = product.precio || 0;
        const stock = parseInt(product.stock) || 0;
        const stock_min = parseInt(product.stockMinimo) || 5;
        const estado = product.estado || 'ACTIVO';
        const unidad = product.unidadMedida || 'UNIDAD';

        let stockClass = "badge-stock-success";
        let stockText = 'En Stock';
        if (stock <= 0) { stockClass = 'badge-stock-danger'; stockText = 'Agotado'; }
        else if (stock <= stock_min) { stockClass = 'badge-stock-warning'; stockText = 'Bajo Stock'; }

        const card = document.createElement('div');
        card.className = 'product-card-item';
        if (estado === 'INACTIVO') card.style.opacity = '0.7';

        card.innerHTML = `
            <div style="display: flex; justify-content: space-between; border-bottom: 1px solid #eee; padding-bottom: 8px; margin-bottom: 12px;">
                <span style="font-weight: 600; color: var(--text-muted); font-size: 0.85rem;">${codigo}</span>
                <span class="${stockClass}">${stockText}</span>
            </div>
            <div style="font-size: 1.1rem; font-weight: 600; min-height: 40px; margin-bottom: 8px; color: var(--text-main);">${nombre}</div>
            <div style="color: var(--text-muted); font-size: 0.85rem;"><i class="fas fa-tag" style="color: var(--primary);"></i> ${product.categoria || 'N/A'} | ${estado}</div>
            
            <div style="display: flex; justify-content: space-between; align-items: center; margin-top: 15px; padding-top: 12px; border-top: 1px dashed #ddd;">
                <div style="font-size: 1.2rem; font-weight: 700; color: var(--primary);">$${parseFloat(precio).toLocaleString()}</div>
                <div style="font-size: 0.9rem; color: var(--text-main);"><strong>${stock}</strong> <span style="color: var(--text-muted); font-size: 0.75rem;">${unidad}</span></div>
            </div>
            
            <div style="display: flex; gap: 15px; justify-content: flex-end; border-top: 1px solid #eee; padding-top: 12px; margin-top: 15px;">
                 <button class="btn-text-primary btn-edit-prod" data-id="${id}"><i class="fas fa-edit"></i> Editar</button>
                 <button class="btn-text-danger btn-delete-prod" data-id="${id}" data-nombre="${nombre.replace(/'/g, "\\'")}"><i class="fas fa-trash"></i> Eliminar</button>
            </div>
        `;
        container.appendChild(card);
    });

    document.querySelectorAll('.btn-edit-prod').forEach(btn => {
        btn.addEventListener('click', (e) => openProductModal(e.currentTarget.dataset.id));
    });
    document.querySelectorAll('.btn-delete-prod').forEach(btn => {
        btn.addEventListener('click', (e) => deleteProduct(e.currentTarget.dataset.id, e.currentTarget.dataset.nombre));
    });
}

function filterProducts() {
    const searchTerm = document.getElementById('productSearchInput').value.toLowerCase();
    const filtered = window.allProducts.filter(p => {
        const matchName = (p.nombreProducto || '').toLowerCase().includes(searchTerm);
        const matchCode = (p.codigoProducto || '').toString().toLowerCase().includes(searchTerm);
        return matchName || matchCode;
    });
    renderProductsList(filtered);
}

function openProductModal(id = null) {
    const modal = document.getElementById('productModal');
    const title = document.getElementById('modalTitle');
    const form = document.getElementById('productForm');

    form.reset();
    document.getElementById('prodId').value = '';

    if (id) {
        const product = window.allProducts.find(p => p.idProducto == id);
        if (product) {
            title.textContent = 'Editar Producto';
            document.getElementById('prodId').value = product.idProducto;
            document.getElementById('prodNombre').value = product.nombreProducto;
            document.getElementById('prodDescripcion').value = product.descripcion || '';
            document.getElementById('prodCodigo').value = product.codigoProducto;
            document.getElementById('prodCategoria').value = product.categoria || '';
            document.getElementById('prodPrecio').value = product.precio;
            document.getElementById('prodStock').value = product.stock;
            document.getElementById('prodStockMin').value = product.stockMinimo || 5;
            document.getElementById('prodUnidad').value = product.unidadMedida || 'UNIDAD';
            document.getElementById('prodEstado').value = product.estado || 'ACTIVO';
        }
    } else {
        title.textContent = 'Nuevo Producto';
    }
    modal.style.display = 'flex';
}

function closeProductModal() {
    const modal = document.getElementById('productModal');
    if (modal) modal.style.display = 'none';
}

async function saveProduct(event) {
    event.preventDefault();
    const btnSubmit = event.target.querySelector('button[type="submit"]');
    btnSubmit.disabled = true;
    const originalText = btnSubmit.innerHTML;
    btnSubmit.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Guardando...';

    const id = document.getElementById('prodId').value;
    const payload = {
        nombreProducto: document.getElementById('prodNombre').value.trim(),
        descripcion: document.getElementById('prodDescripcion').value.trim(),
        codigoProducto: document.getElementById('prodCodigo').value.trim(),
        categoria: document.getElementById('prodCategoria').value.trim(),
        precio: parseFloat(document.getElementById('prodPrecio').value),
        stock: parseInt(document.getElementById('prodStock').value) || 0,
        stockMinimo: parseInt(document.getElementById('prodStockMin').value) || 5,
        unidadMedida: document.getElementById('prodUnidad').value,
        estado: document.getElementById('prodEstado').value
    };

    let url = './api/productos';
    let method = 'POST';
    if (id) {
        url += `/${id}`;
        method = 'PUT';
    }

    try {
        const response = await fetch(url, {
            method: method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });

        if (response.ok) {
            closeProductModal();
            await fetchProducts();
            alert(`Producto ${id ? 'actualizado' : 'creado'} correctamente.`);
        } else {
            const errorData = await response.json().catch(() => ({}));
            alert('Error al guardar: ' + (errorData.message || response.statusText));
        }
    } catch (error) {
        console.error(error);
        alert('Error de conexión al guardar el producto');
    } finally {
        btnSubmit.disabled = false;
        btnSubmit.innerHTML = originalText;
    }
}

async function deleteProduct(id, nombre) {
    if (!confirm(`¿Estás seguro que deseas eliminar el producto: ${nombre}? \nEsta acción no se puede deshacer.`)) return;

    try {
        const response = await fetch(`./api/productos/${id}`, { method: 'DELETE' });
        if (response.ok) {
            await fetchProducts();
            alert('Producto eliminado correctamente');
        } else {
            alert('Error al eliminar el producto');
        }
    } catch (error) {
        console.error(error);
        alert('Error de conexión al eliminar el producto');
    }
}
