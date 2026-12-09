import Api from "../services/api.js";
import Product from "../models/product.js";

const api = new Api();
let productList = [];
let filteredList = [];

const getId = (id) => document.getElementById(id);

const formatPrice = (price) =>
  "$" + Number(price).toLocaleString("en-US", { maximumFractionDigits: 2 });

const escapeHtml = (value) =>
  String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");

function fetchProducts() {
  getId("tblProduct").innerHTML =
    '<tr><td class="h-44 text-center text-slate-400" colspan="7">Đang tải dữ liệu...</td></tr>';

  api
    .getListProductAPI()
    .then((result) => {
      productList = result.data.map(
        (item) =>
          new Product(
            item.id,
            item.name,
            item.price,
            item.screen,
            item.backCamera,
            item.frontCamera,
            item.img,
            item.desc,
            item.type
          )
      );
      applyFilters();
    })
    .catch((error) => {
      console.error(error);
      getId("tblProduct").innerHTML =
        '<tr><td class="h-44 text-center text-red-600" colspan="7">Không thể tải danh sách sản phẩm.</td></tr>';
    });
}

function applyFilters() {
  const keyword = getId("searchInput").value.trim().toLowerCase();
  filteredList = productList.filter((product) =>
    product.name.toLowerCase().includes(keyword)
  );

  const sortValue = getId("sortPrice").value;
  if (sortValue) {
    filteredList.sort((a, b) =>
      sortValue === "asc" ? Number(a.price) - Number(b.price) : Number(b.price) - Number(a.price)
    );
  }

  renderProducts(filteredList);
}

function renderProducts(data) {
  getId("productCount").textContent =
    `${data.length} sản phẩm${data.length !== 1 ? "" : ""}`;

  if (!data.length) {
    getId("tblProduct").innerHTML =
      '<tr><td class="h-44 text-center text-slate-400" colspan="7">Không tìm thấy sản phẩm phù hợp.</td></tr>';
    return;
  }

  getId("tblProduct").innerHTML = data
    .map(
      (product, index) => `
        <tr class="transition hover:bg-slate-50">
          <td class="whitespace-nowrap px-4 py-4 text-slate-500">${index + 1}</td>
          <td class="px-4 py-3">
            <div class="flex min-w-[240px] items-center gap-3">
              <img class="h-14 w-14 rounded-lg bg-slate-100 object-contain p-1" src="${escapeHtml(product.img)}" alt="${escapeHtml(product.name)}"
                onerror="this.onerror=null;this.src='../user/assets/img/product-header2.png'" />
              <div class="min-w-0">
                <strong class="block text-navy">${escapeHtml(product.name)}</strong>
                <small class="mt-1 block max-w-[220px] overflow-hidden text-ellipsis whitespace-nowrap text-slate-500">${escapeHtml(product.desc)}</small>
              </div>
            </div>
          </td>
          <td class="whitespace-nowrap px-4 py-4"><strong class="font-extrabold text-primary">${formatPrice(product.price)}</strong></td>
          <td class="px-4 py-4 text-slate-600">${escapeHtml(product.screen)}</td>
          <td class="whitespace-nowrap px-4 py-4 text-slate-600">
            <span class="block">Sau: ${escapeHtml(product.backCamera)}</span>
            <span class="mt-1 block">Trước: ${escapeHtml(product.frontCamera)}</span>
          </td>
          <td class="px-4 py-4"><span class="rounded-full bg-blue-50 px-2.5 py-1 text-xs font-extrabold capitalize text-primary">${escapeHtml(product.type)}</span></td>
          <td class="whitespace-nowrap px-4 py-4 text-center">
            <button class="mx-0.5 h-9 w-9 rounded-lg bg-blue-50 text-primary transition hover:bg-blue-100 focus:outline-none focus:ring-4 focus:ring-blue-100" type="button" onclick="handleEdit('${product.id}')" title="Cập nhật" aria-label="Cập nhật ${escapeHtml(product.name)}">
              <i class="fas fa-edit"></i>
            </button>
            <button class="mx-0.5 h-9 w-9 rounded-lg bg-red-50 text-red-600 transition hover:bg-red-100 focus:outline-none focus:ring-4 focus:ring-red-100" type="button" onclick="handleDelete('${product.id}')" title="Xóa" aria-label="Xóa ${escapeHtml(product.name)}">
              <i class="fas fa-trash"></i>
            </button>
          </td>
        </tr>`
    )
    .join("");
}

function openModal(product) {
  getId("productForm").reset();
  clearErrors();

  if (product) {
    getId("modalTitle").textContent = "Cập nhật sản phẩm";
    getId("btnSubmit").textContent = "Cập nhật";
    getId("productId").value = product.id;
    getId("name").value = product.name;
    getId("price").value = product.price;
    getId("screen").value = product.screen;
    getId("backCamera").value = product.backCamera;
    getId("frontCamera").value = product.frontCamera;
    getId("img").value = product.img;
    getId("desc").value = product.desc;
    getId("type").value = product.type.toLowerCase();
  } else {
    getId("modalTitle").textContent = "Thêm sản phẩm";
    getId("btnSubmit").textContent = "Thêm sản phẩm";
    getId("productId").value = "";
  }

  getId("productModal").classList.remove("hidden");
  getId("productModal").classList.add("flex");
  getId("productModal").setAttribute("aria-hidden", "false");
  getId("name").focus();
}

function closeModal() {
  getId("productModal").classList.remove("flex");
  getId("productModal").classList.add("hidden");
  getId("productModal").setAttribute("aria-hidden", "true");
  clearErrors();
}

function clearErrors() {
  ["name", "price", "screen", "backCamera", "frontCamera", "img", "desc", "type"].forEach(
    (id) => {
      getId(id).classList.remove("border-red-500", "ring-4", "ring-red-100");
      getId(`${id}Error`).textContent = "";
    }
  );
}

function validateForm() {
  clearErrors();
  let valid = true;
  const fields = ["name", "price", "screen", "backCamera", "frontCamera", "img", "desc", "type"];

  fields.forEach((id) => {
    const value = getId(id).value.trim();
    if (!value) {
      getId(id).classList.add("border-red-500", "ring-4", "ring-red-100");
      getId(`${id}Error`).textContent = "Trường này không được để trống.";
      valid = false;
    }
  });

  const price = Number(getId("price").value);
  if (getId("price").value && (!Number.isFinite(price) || price <= 0)) {
    getId("price").classList.add("border-red-500", "ring-4", "ring-red-100");
    getId("priceError").textContent = "Giá phải là số lớn hơn 0.";
    valid = false;
  }

  const img = getId("img").value.trim();
  if (img && !/^https?:\/\/.+/i.test(img)) {
    getId("img").classList.add("border-red-500", "ring-4", "ring-red-100");
    getId("imgError").textContent = "Link hình ảnh phải bắt đầu bằng http hoặc https.";
    valid = false;
  }

  return valid;
}

function getFormProduct() {
  return new Product(
    getId("productId").value,
    getId("name").value.trim(),
    Number(getId("price").value),
    getId("screen").value.trim(),
    getId("backCamera").value.trim(),
    getId("frontCamera").value.trim(),
    getId("img").value.trim(),
    getId("desc").value.trim(),
    getId("type").value
  );
}

function submitProduct(event) {
  event.preventDefault();
  if (!validateForm()) return;

  const product = getFormProduct();
  const isUpdate = Boolean(product.id);
  getId("btnSubmit").disabled = true;

  const request = isUpdate ? api.updateProductAPI(product) : api.addProductAPI(product);
  request
    .then(() => {
      closeModal();
      showToast(isUpdate ? "Cập nhật sản phẩm thành công!" : "Thêm sản phẩm thành công!");
      fetchProducts();
    })
    .catch((error) => {
      console.error(error);
      showToast("Thao tác thất bại. Vui lòng thử lại!", "error");
    })
    .finally(() => {
      getId("btnSubmit").disabled = false;
    });
}

function handleEdit(id) {
  const product = productList.find((item) => String(item.id) === String(id));
  if (product) openModal(product);
}
window.handleEdit = handleEdit;

function handleDelete(id) {
  const product = productList.find((item) => String(item.id) === String(id));
  if (!product) return;
  if (!confirm(`Bạn có chắc muốn xóa sản phẩm "${product.name}"?`)) return;

  api
    .deleteProductAPI(id)
    .then(() => {
      showToast("Đã xóa sản phẩm!");
      fetchProducts();
    })
    .catch((error) => {
      console.error(error);
      showToast("Xóa sản phẩm thất bại!", "error");
    });
}
window.handleDelete = handleDelete;

function showToast(message, type = "success") {
  const toast = getId("toast");
  toast.textContent = message;
  toast.classList.remove("translate-y-24", "opacity-0", "bg-navy", "bg-red-600");
  toast.classList.add("translate-y-0", "opacity-100", type === "error" ? "bg-red-600" : "bg-navy");
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => {
    toast.classList.remove("translate-y-0", "opacity-100");
    toast.classList.add("translate-y-24", "opacity-0");
  }, 2500);
}

getId("btnOpenAdd").addEventListener("click", () => openModal());
getId("btnCloseModal").addEventListener("click", closeModal);
getId("btnCancel").addEventListener("click", closeModal);
getId("productForm").addEventListener("submit", submitProduct);
getId("searchInput").addEventListener("input", applyFilters);
getId("sortPrice").addEventListener("change", applyFilters);
getId("productModal").addEventListener("click", (event) => {
  if (event.target === getId("productModal")) closeModal();
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") closeModal();
});

fetchProducts();
