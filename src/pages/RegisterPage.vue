<script setup>
import {reactive} from 'vue';
import axios from 'axios';
import { useRouter } from 'vue-router';

const router = useRouter();

const state = reactive({
  form: {
    username: '',
    password: '',
    confirmPassword: '',
    name: ''
  },
  error: {
    username: null,
    password: null,
    confirmPassword: null,
    name: null
  }
});

const onSubmit = async () =>{
  // Start validate form
  if(state.form.username.trim().length < 4){
    state.error.username = 'Tên tài khoản phải có ít nhất 4 ký tự';
  }else{
    state.error.username = null;
  }

  if(state.form.password.trim().length < 6){
    state.error.password = 'Mật khẩu phải có ít nhất 6 ký tự';
  }else{
    state.error.password = null;
  }

  if(state.form.password != state.form.confirmPassword){
    state.error.confirmPassword = 'Mật khẩu và mật khẩu xác nhận phải trùng nhau';
  }else{
    state.error.confirmPassword = null;
  }

  if(state.form.name.trim().length == 0){
    state.error.name = 'Họ và tên không được bỏ trống';
  }else{
    state.error.name = null;
  }
  // End validate form

  if(state.error.name == null
    && state.error.username == null
    && state.error.password == null
    && state.error.confirmPassword == null
  ){
    try{
      // Kiểm tra username có tồn tại trong json-server chưa
      // Trả về một mảng user nếu tìm thấy
      const responseUser = await axios({
        method: 'GET',
        url: 'http://localhost:3000/users',
        // Dùng query params gửi qua endpoint để thực hiện kiểm tra
        // Dùng lệnh lookup để thực hiện kiểm tra
        // eq => equals => So sánh bằng
        params:{
          "_where": JSON.stringify({
            "username": {
              "eq": state.form.username
            }
          })
        }
      });

      if(responseUser.data?.length > 0){
        state.error.username = 'Tên tài khoản đã tồn tại';
        return;
      }

      // Thực hiện đăng ký tài khoản và chuyển về trang đăng nhập
      const responseData = await axios({
        method: 'POST',
        url: 'http://localhost:3000/users',
        data: JSON.stringify({
          "username": state.form.username,
          "password": state.form.password,
          "name": state.form.name,
          "role": "USER",
          "status": "ACTIVE",
        })
      })

      if(responseData.status == 201){
        alert("Đăng ký thành công");
        router.push("/login");
      }else{
        alert("Đăng ký thất bại");
      }
    }catch(e){
      console.error(e);
      alert("Đăng ký thất bại vui lòng thực hiện lại")
    }
  }

  
}

</script>

<template>
  <div class="container">
    <div class="offset-3 col-6">
      <h1 class="mt-3 mb-3">Đăng ký</h1>
      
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

      <div class="mb-3">
        <label for="exampleFormControlInput1" class="form-label">Xác nhận mật khẩu</label>
        <input v-model="state.form.confirmPassword" type="text" class="form-control">
        <small v-if="state.error.confirmPassword != null" class="text-danger">{{ state.error.confirmPassword }}</small>
      </div>

      <div class="mb-3">
        <label for="exampleFormControlInput1" class="form-label">Họ và tên</label>
        <input v-model="state.form.name" type="text" class="form-control">
        <small v-if="state.error.name != null" class="text-danger">{{ state.error.name }}</small>
      </div>

      <button @click="onSubmit" class="btn btn-primary">Đăng ký</button>
    </div>
  </div>
</template>

<style scoped></style>
