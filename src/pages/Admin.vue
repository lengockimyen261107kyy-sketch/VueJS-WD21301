<script setup>
import { RouterView, useRouter } from 'vue-router';
import Cookies from 'universal-cookie';
import {onBeforeMount} from 'vue';

const router = useRouter();
// Khởi tạo cookie ở browser
// Để cookie được sử dụng ở tất cả các url
// Khi lưu hoặc khi lấy đều bắt buộc khởi tạo và ghi path: '/'

// Ví dụ ở /login khi lưu cookie không cài đặt path: '/'
// => Cookie này sẽ được lưu với path: '/login'
// => Chỉ component của Login mới đọc được giá trị của cookie

const cookies = new Cookies(null, {path: '/'});
// onBeforeMount 
// => Là một event sẽ được kích hoạt trước khi component hiện tại render

onBeforeMount(()=>{
    // Lấy USER_ID và USER_ROLE ở cookie để kiểm tra
    const userId = cookies.get("USER_ID");
    const role = cookies.get("USER_ROLE");

    if(userId == null || role == null || role != 'ADMIN'){
        router.push("/login");
    }
});
</script>

<template>
  <RouterView/>
</template>

<style scoped></style>
