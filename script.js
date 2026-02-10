// 1. إعدادات الأنميشن
    AOS.init({ duration: 1000, once: true });

    // 2. قائمة الموبايل
    function toggleMenu() {
        document.getElementById('navLinks').classList.toggle('active');
    }

    // 3. التحكم في ظهور زر الـ SOLDE
    window.onscroll = function () {
        const badge = document.getElementById("promoBadge");
        if (badge) {
            if (document.body.scrollTop > 200 || document.documentElement.scrollTop > 200) {
                badge.classList.add("active");
            } else {
                badge.classList.remove("active");
            }
        }
    };

    // 4. وظائف الإدارة
    function openAdmin() {
        const savedPass = localStorage.getItem('adminPassword') || "1234";
        let pass = prompt("Entrez le mot de passe admin:");
        if (pass === savedPass) {
            document.getElementById('adminPanel').style.display = 'block';
            document.body.classList.add('show-admin-tools');
        } else {
            alert("Accès refusé!");
        }
    }

    function closeAdmin() {
        document.getElementById('adminPanel').style.display = 'none';
        alert("Mode Admin active: Vous pouvez supprimer des produits directement.");
    }

    function logoutAdmin() {
        document.body.classList.remove('show-admin-tools');
        document.getElementById('adminPanel').style.display = 'none';
        alert("Mode Admin désactivé.");
    }

    function changePassword() {
        const newPass = document.getElementById('newAdminPass').value;
        if (newPass.length < 15) {
            alert("Minimum 15 caractères!");
            return;
        }
        localStorage.setItem('adminPassword', newPass);
        alert("Succès!");
        document.getElementById('newAdminPass').value = ""; 
    }

    // 5. إضافة منتج جديد مع خاصية "النوع"
    function addNewProduct() {
        const category = document.getElementById('prodCategory').value; // القائمة المنسدلة التي أضفتها أنت
        const fileInput = document.getElementById('prodImage');
        const nameInput = document.getElementById('prodName');
        const oldPriceInput = document.getElementById('prodOldPrice');
        const newPriceInput = document.getElementById('prodNewPrice');
        const discountInput = document.getElementById('prodDiscount');

        if (!fileInput.files[0] || !nameInput.value || !newPriceInput.value) {
            alert("Veuillez remplir les champs obligatoires !");
            return;
        }

        const reader = new FileReader();
        reader.onload = function (e) {
            const newProduct = {
                id: Date.now(),
                category: category, // تخزين النوع (normal أو sale)
                image: e.target.result,
                name: nameInput.value,
                oldPrice: category === 'sale' ? oldPriceInput.value : '',
                newPrice: newPriceInput.value,
                discount: category === 'sale' ? discountInput.value : ''
            };

            let products = JSON.parse(localStorage.getItem('allProducts')) || [];
            products.push(newProduct);
            localStorage.setItem('allProducts', JSON.stringify(products));

            renderProducts(); // تحديث القائمتين

            // تصفير الخانات
            fileInput.value = ""; nameInput.value = ""; 
            oldPriceInput.value = ""; newPriceInput.value = ""; discountInput.value = "";

            alert("Produit ajouté avec succès dans la catégorie: " + (category === 'sale' ? 'Solde' : 'Normal'));
        };
        reader.readAsDataURL(fileInput.files[0]);
    }

    // 6. حذف منتج واحد
    function deleteSingleProduct(id) {
        if (confirm("Supprimer ce produit ?")) {
            let products = JSON.parse(localStorage.getItem('allProducts')) || [];
            products = products.filter(p => p.id !== id);
            localStorage.setItem('allProducts', JSON.stringify(products));
            renderProducts();
        }
    }

    // 7. رسم المنتجات وفصلها تلقائياً
    // استبدل دالة renderProducts بهذا التحديث المركز
function renderProducts() {
    const saleGrid = document.getElementById('dynamicSalesGrid');
    const normalGrid = document.getElementById('normalProductsGrid');
    
    // سحب البيانات من المخزن الموحد
    const products = JSON.parse(localStorage.getItem('allProducts')) || [];
    
    // تنظيف الشبكات قبل الرسم
    if (saleGrid) saleGrid.innerHTML = "";
    if (normalGrid) normalGrid.innerHTML = "";

    // إذا كانت القائمة فارغة تماماً
    if (products.length === 0 && saleGrid) {
        saleGrid.innerHTML = "<p style='color:gray; grid-column:1/-1;'>Aucune offre disponible.</p>";
    }

    products.forEach(prod => {
        const isSale = prod.category === 'sale';
        
        const cardHtml = `
            <div class="product-card" data-aos="fade-up" id="prod-${prod.id}">
                <button onclick="deleteSingleProduct(${prod.id})" class="delete-prod-btn" title="Supprimer">
                    <i class="fas fa-trash-alt"></i>
                </button>
                ${isSale ? `<div class="sale-badge">${prod.discount || '-50%'}</div>` : ''}
                <div class="product-img" style="background-image: url('${prod.image}');"></div>
                <div class="product-info">
                    <h3>${prod.name}</h3>
                    <p class="price">
                        ${isSale ? `<del style="color: gray; font-size: 12px;">${prod.oldPrice} DA</del> ` : ''} 
                        ${prod.newPrice} DA
                    </p>
                    <a href="thanks.html?product=${encodeURIComponent(prod.name)}" class="wa-btn">
                        <i class="fab fa-whatsapp"></i> Profiter
                    </a>
                </div>
            </div>`;

        // منطق التوزيع
        if (isSale) {
            if (saleGrid) saleGrid.innerHTML += cardHtml;
        } else {
            if (normalGrid) normalGrid.innerHTML += cardHtml;
        }
    });

    if (typeof AOS !== 'undefined') AOS.refresh();
}
    window.onload = function () {
        renderProducts();
    };
    //Chiq-chop022026