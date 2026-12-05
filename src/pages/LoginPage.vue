<script setup>
import {reactive} from 'vue';
import {RouterLink, useRouter} from 'vue-router';
import axios from 'axios';
import Cookies from 'universal-cookie';
const router = useRouter();

const state = reactive({
  form: {
    username: '',
    password: ''
  },
  error: {
    username: null,
    password: null
  }
});

const onSubmit = async () => {
  // Kiểm tra lỗi không được bỏ trống ở cả 2 input

  if(state.form.username.trim().length == 0){
    state.error.username = 'Tên tài khoản không được bỏ trống';
  }else{
    state.error.username = null;
  }

  if(state.form.password.trim().length == 0){
    state.error.password = 'Mật khẩu không được bỏ trống';
  }else{
    state.error.password = null;
  }


  if(state.error.username == null && state.error.password == null){
    try{
      const responseUser = await axios({
        method: 'GET',
        url: 'http://localhost:3000/users',
        params:{
          "_where": JSON.stringify({
            "username": {
              "eq": state.form.username
            },
            "password": {
              "eq": state.form.password
            }
          })
        }
      });
      if(responseUser.data?.length == 0){
        alert("Tên tài khoản hoặc mật khẩu không đúng");
        return;
      }
      
      const user = responseUser.data[0];

      if(user.status != 'ACTIVE'){
        alert("Tài khoản đã bị khoá vui lòng liên hệ quản trị viên");
        return;
      }

      // Sau khi đăng nhập thành công
      // Sẽ lưu userID và role vào cookie
      // Để người dùng không cần đăng nhập nhiều lần
      // Và để kiểm tra vai trò có hợp lệ truy cập vào phần quản lý hay không

      // Thời hạn cookie 3 ngày
      const expires3d = 60 * 60 * 24 * 3;

      const cookies = new Cookies(null, {
        path: '/', 
        maxAge: expires3d
      });

      // http://localhost:5173

      cookies.set('USER_ID', user.id);
      cookies.set('USER_ROLE', user.role);

      if(user.role == 'ADMIN'){
        router.push("/admin/products");
      }else{
        router.push("/");
      }
    }catch(e){
      console.error(e);
      alert("Tên tài khoản hoặc mật khẩu không đúng");
    }
  }
}

</script>

<template>
  <div class="container">
    <div class="offset-3 col-6">
      <h1 class="mt-3 mb-3">Đăng nhập</h1>
      
      <div class="mb-3">
        <label for="exampleFormControlInput1" class="form-label">Tên tài khoản</label>
        <input v-model="state.form.username" type="text" class="form-control">
        <small v-if="state.error.username != null" class="text-danger">{{ state.error.username }}</small>
      </div>

      <div class="mb-3">
        <label for="exampleFormControlInput1" class="form-label">Mật khẩu</label>
        <input v-model="state.form.password" type="password" class="form-control">
        <small v-if="state.error.password != null" class="text-danger">{{ state.error.password }}</small>
      </div>

      <button @click="onSubmit" class="btn btn-primary">Đăng nhập</button>
    </div>
  </div>
</template>

<style scoped></style>
