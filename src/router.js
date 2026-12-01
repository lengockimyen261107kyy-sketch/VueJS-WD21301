import {createRouter, createWebHistory} from 'vue-router';

import HomePage from './pages/HomePage.vue';
import LoginPage from './pages/LoginPage.vue';
import RegisterPage from './pages/RegisterPage.vue';
// Đối với dynamic router sẽ thường dùng với các trang có truyền id lên url 
// id là giá trị ngẫu nhiên không cố định 
import ProductDetail from './pages/ProductDetail.vue';
import AdminProduct from './pages/AdminProduct.vue';
import AdminProductForm from './pages/AdminProductForm.vue';

import Cart from './pages/Cart.vue';
import Orders from './pages/Orders.vue';
import OrderDetail from './pages/OrderDetail.vue';
import Admin from './pages/Admin.vue';
import User from './pages/User.vue';

const routes = [
    {path: '/', component: HomePage},
    {path: '/login', component: LoginPage},
    {path: '/register', component: RegisterPage},
    {path: '/product-detail/:id', component: ProductDetail},
    // Các trang quản trị sẽ có tiền tố url /admin/**
    {
        // Đối với path ở routes root sẽ có dấu / phía trước
        path: '/admin',
        component: Admin, // Nơi kiểm tra vai trò và thông tin đăng nhập của user
        children: [
            // Đối với path ở children => Không khai báo dấu / phía
            // Khi người dùng chạy url localhost:4567/admin/products
            // => Component Admin sẽ chạy trước => Render AdminProduct
            // /admin/products
            {path: 'products', component: AdminProduct},
            {path: 'products/form', component: AdminProductForm},
        ]
    },
    // Các trang user sẽ có tiền tố url /user/**
    {
        path: '/user',
        component: User,
        children: [
            {path: 'cart', component: Cart},
            {path: 'orders', component: Orders},
            {path: 'order-detail/:id', component: OrderDetail},
        ]
    },
];

// :id này là giá trị sẽ nhận ở url khi user mở
// :id => Số, chuỗi, JSON Object, JSON Array,....
// /product-detail/1
// /product-detail/abc

const router = createRouter({
    history: createWebHistory(import.meta.env.BASE_URL),
    routes: routes
});

export default router;
