import Api from "../services/api.js";
import Product from "../models/product.js";
import CartItem from "../models/cartItem.js";
const api = new Api();

//mảng sản phẩm lấy từ BE
let listProduct = [];
//mảng giỏ hàng (biến global) - chứa các đối tượng CartItem
let cart = [];

function getId(id) {
  return document.getElementById(id);
}

function formatPrice(price) {
  return "$" + Number(price).toLocaleString("en-US");
}

/**
 * Lấy danh sách sản phẩm
 */
function fetchListProduct() {
  getId("loading").style.display = "block";
  const promise = api.getListProductAPI();
  promise
    .then(function (result) {
      //chuyển data từ BE thành các đối tượng Product
      listProduct = result.data.map(function (item) {
        return new Product(
          item.id,
          item.name,
          item.price,
          item.screen,
          item.backCamera,
          item.frontCamera,
          item.img,
          item.desc,
          item.type
        );
      });
      renderListProduct(listProduct);
      getId("loading").style.display = "none";
    })
    .catch(function (error) {
      console.log(error);
      getId("loading").innerHTML = "Không tải được danh sách sản phẩm!";
    });
}

function renderListProduct(data) {
  let content = "";
  data.forEach(function (product) {
    content += `
      <div class="flex flex-col rounded-2xl bg-white p-5 shadow-md transition hover:-translate-y-1 hover:shadow-xl">
        <img src="${product.img}" alt="${product.name}" referrerpolicy="no-referrer" class="h-64 w-full rounded-xl object-contain" onerror="this.onerror=null;this.src='./assets/img/product-header2.png'" />
        <div class="mt-5 flex items-start justify-between gap-3">
          <div>
            <h3 class="text-xl font-bold text-navy">${product.name}</h3>
            <p class="mt-1 text-sm text-slate-500">${product.desc}</p>
          </div>
          <h3 class="text-xl font-bold text-primary">${formatPrice(product.price)}</h3>
        </div>
        <ul class="mt-4 flex-1 space-y-1 text-sm text-slate-500">
          <li><i class="fa fa-mobile-alt w-5 text-primary"></i> Màn hình: ${product.screen}</li>
          <li><i class="fa fa-camera w-5 text-primary"></i> Camera sau: ${product.backCamera}</li>
          <li><i class="fa fa-camera-retro w-5 text-primary"></i> Camera trước: ${product.frontCamera}</li>
        </ul>
        <div class="mt-5 flex items-center justify-between">
          <div class="text-yellow-400">
            <i class="fa fa-star"></i>
            <i class="fa fa-star"></i>
            <i class="fa fa-star"></i>
            <i class="fa fa-star"></i>
            <i class="fa fa-star"></i>
          </div>
          <button class="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-700" onclick="handleAddToCart('${product.id}')">
            <i class="fa fa-shopping-cart"></i> Buy Now
          </button>
        </div>
      </div>
    `;
  });
  if (data.length === 0) {
    content = `<p class="col-span-full text-center text-slate-500">Không có sản phẩm nào!</p>`;
  }
  getId("productList").innerHTML = content;
}

/**
 * Filter theo loại sản phẩm (onchange của select)
 */
function handleFilter() {
  const type = getId("selectType").value;
  if (type === "all") {
    renderListProduct(listProduct);
    return;
  }
  const result = [];
  listProduct.forEach(function (product) {
    //data có thể là "Samsung", "samsung", "Iphone" => đưa về chữ thường
    if (product.type.toLowerCase() === type) {
      result.push(product);
    }
  });
  renderListProduct(result);
}
window.handleFilter = handleFilter;

/**
 * Tìm vị trí sản phẩm trong giỏ hàng
 */
function findIndexCart(id) {
  let index = -1;
  for (let i = 0; i < cart.length; i++) {
    if (cart[i].product.id === id) {
      index = i;
      break;
    }
  }
  return index;
}

/**
 * Thêm sản phẩm vào giỏ hàng
 * - chưa có => push CartItem với quantity = 1
 * - có rồi => tăng quantity lên 1
 */
function handleAddToCart(id) {
  const product = listProduct.find(function (item) {
    return item.id === id;
  });
  if (!product) return;

  const index = findIndexCart(id);
  if (index === -1) {
    const cartItem = new CartItem(product, 1);
    cart.push(cartItem);
  } else {
    cart[index].quantity += 1;
  }
  renderCart();
  setLocalStorage();
  showToast(`Đã thêm ${product.name} vào giỏ hàng`);
}
window.handleAddToCart = handleAddToCart;

/**
 * In giỏ hàng ra màn hình + tính tổng tiền
 */
function renderCart() {
  let content = "";
  let total = 0;
  let count = 0;

  cart.forEach(function (item, i) {
    const amount = item.product.price * item.quantity;
    total += amount;
    count += item.quantity;
    content += `
      <tr class="border-b">
        <td class="p-2">${i + 1}</td>
        <td class="p-2"><img src="${item.product.img}" alt="${item.product.name}" referrerpolicy="no-referrer" onerror="this.onerror=null;this.src='./assets/img/product-header2.png'" class="mx-auto h-12 w-12 object-contain" /></td>
        <td class="p-2 text-left font-semibold">${item.product.name}</td>
        <td class="p-2">${formatPrice(item.product.price)}</td>
        <td class="p-2">
          <div class="flex items-center justify-center gap-2">
            <button class="h-7 w-7 rounded border border-primary text-primary hover:bg-primary hover:text-white" onclick="handleDecrease('${item.product.id}')">
              <i class="fa fa-minus text-xs"></i>
            </button>
            <span class="w-6 font-bold">${item.quantity}</span>
            <button class="h-7 w-7 rounded border border-primary text-primary hover:bg-primary hover:text-white" onclick="handleIncrease('${item.product.id}')">
              <i class="fa fa-plus text-xs"></i>
            </button>
          </div>
        </td>
        <td class="p-2 font-semibold">${formatPrice(amount)}</td>
        <td class="p-2">
          <button class="h-8 w-8 rounded bg-red-500 text-white hover:bg-red-600" onclick="handleRemove('${item.product.id}')">
            <i class="fa fa-trash text-xs"></i>
          </button>
        </td>
      </tr>
    `;
  });

  if (cart.length === 0) {
    content = `<tr><td colspan="7" class="p-6 text-center text-slate-500">Giỏ hàng trống</td></tr>`;
  }

  getId("tblCart").innerHTML = content;
  getId("totalPrice").innerHTML = formatPrice(total);
  getId("cartCount").innerHTML = count;
}

/**
 * Tăng / giảm số lượng
 */
function handleIncrease(id) {
  const index = findIndexCart(id);
  if (index === -1) return;
  cart[index].quantity += 1;
  renderCart();
  setLocalStorage();
}
window.handleIncrease = handleIncrease;

function handleDecrease(id) {
  const index = findIndexCart(id);
  if (index === -1) return;
  if (cart[index].quantity > 1) {
    cart[index].quantity -= 1;
  } else {
    //số lượng = 1 mà giảm nữa => hỏi xóa khỏi giỏ
    const isOk = confirm("Bạn có muốn xóa sản phẩm này khỏi giỏ hàng?");
    if (!isOk) return;
    cart.splice(index, 1);
  }
  renderCart();
  setLocalStorage();
}
window.handleDecrease = handleDecrease;

/**
 * Xóa sản phẩm khỏi giỏ hàng
 */
function handleRemove(id) {
  const index = findIndexCart(id);
  if (index === -1) return;
  cart.splice(index, 1);
  renderCart();
  setLocalStorage();
}
window.handleRemove = handleRemove;

/**
 * Thanh toán => clear giỏ hàng
 */
getId("btnCheckout").onclick = function () {
  if (cart.length === 0) {
    alert("Giỏ hàng đang trống!");
    return;
  }
  alert(`Thanh toán thành công! Tổng tiền: ${getId("totalPrice").innerHTML}`);
  cart = [];
  renderCart();
  setLocalStorage();
};

/**
 * LocalStorage
 */
function setLocalStorage() {
  //chuyển mảng cart thành chuỗi JSON
  const dataString = JSON.stringify(cart);
  localStorage.setItem("CART", dataString);
}

function getLocalStorage() {
  const dataString = localStorage.getItem("CART");
  if (!dataString) return;
  //chuyển chuỗi JSON về lại mảng
  const dataJson = JSON.parse(dataString);
  cart = dataJson.map(function (item) {
    return new CartItem(item.product, item.quantity);
  });
}

/**
 * Thông báo nhỏ khi thêm vào giỏ
 */
function showToast(mess) {
  const toast = getId("toast");
  toast.innerHTML = mess;
  toast.classList.remove("opacity-0", "translate-y-24");
  setTimeout(function () {
    toast.classList.add("opacity-0", "translate-y-24");
  }, 1500);
}

/**
 * Mở / đóng giỏ hàng
 */
function openCart() {
  getId("cartModal").classList.remove("hidden");
  getId("cartModal").classList.add("flex");
}
window.openCart = openCart;

function closeCart() {
  getId("cartModal").classList.add("hidden");
  getId("cartModal").classList.remove("flex");
}
window.closeCart = closeCart;

//bấm ra vùng tối bên ngoài thì đóng giỏ hàng
getId("cartModal").onclick = function (event) {
  if (event.target === getId("cartModal")) {
    closeCart();
  }
};

/**
 * Menu mobile
 */
getId("btnMenu").onclick = function () {
  getId("navMenu").classList.toggle("hidden");
};

getLocalStorage();
renderCart();
fetchListProduct();
