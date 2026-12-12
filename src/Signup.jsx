import { useForm, useWatch } from 'react-hook-form';
export default function Signup() {

  const { register, handleSubmit, control, formState: { errors } } = useForm();
  const onSubmit = registration
  const username = useWatch({ control, name: "username", defaultValue: "" });
  const password = useWatch({ control, name: "password", defaultValue: "" });
  const email = useWatch({ control, name: "email", defaultValue: "" });
  const role = useWatch({ control, name: "role", defaultValue: "" });


//make a post request

async function registration(){
try {
 let response=await fetch('http://localhost:3000/api/register',{
    method:'POST',
    headers:{
          'Content-Type': 'application/json',
    },
    body:JSON.stringify({username,password,email,role})
  })
  let finalreponse=await response.json()
  console.log(finalreponse)
  alert(finalreponse.msg)
} catch (error) {
  console.log(error)
}
}







  
  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <input type="text" placeholder="username" {...register("username", {required: true, maxLength: 100, })} />
   
      {errors.username && <p>Username is required</p>}
      <input type="text" placeholder="email" {...register("email", {required: true, pattern: /^\S+@\S+$/i})} />
      {errors.email && <p>Enter a valid email</p>}
      <input type="password" placeholder="password" {...register("password", {required: true, minLength: 8})} />
      {errors.password && <p>Password must be at least 8 characters</p>}
      <select {...register("role", { required: true })}>
        <option value="seller">seller</option>
        <option value="buyer">buyer</option>
        <option value="admin">admin</option>
      </select>

      <input type="submit" />
    </form>
  );
}