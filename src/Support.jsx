import {useState} from "react"
import {z} from "zod"
function Support() {
 const [email, setemail]= useState('')
 const [password, setpassword]= useState('')

 let userdetials=z.object({
  email:z.email(),
  password:z.string().min(8)

 })
 let vaildateemail=userdetials.parse(email  )
 let sendlogindetails=async (e)=>{
  e.preventDefault()
  try {
   let response=await fetch('http://localhost:3000/api/login',{
      method:'POST',
      headers:{
        'Content-Type': 'application/json',
      },
      body:JSON.stringify({email,password})
    })

   let finalresponse=await response.json()
   alert(finalresponse.msg)
   localStorage.setItem("token",finalresponse.token)
   console.log(finalresponse)
  } catch (error) {
    console.log(error)
  }
 }

  return (
   <>
   <form    onSubmit={sendlogindetails}             style={{textAlign:"center"}}   >
   <input   onChange={(e)=>{setemail(e.target.value)}}        placeholder="email"  type="text" /><br />
  
   <input   onChange={(e)=>{setpassword(e.target.value)}}                            placeholder="password" type="text" /><br />
  
   <button type="submit"   >Login</button>
  </form>
   </>
  )
}

export default Support