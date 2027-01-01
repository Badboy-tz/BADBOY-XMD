const express=require('express');
const pair=require('./pair');
const app=express();
app.use(express.json());
app.use(express.static('public'));
app.post('/pair',async(req,res)=>{
  if(!req.body.number)return res.status(400).json({message:'Enter number'});
  try{await pair(req.body.number,res);}
  catch(e){if(!res.headersSent)res.status(500).json({message:'Pairing failed, try again'});}
});
app.listen(process.env.PORT||3000,()=>console.log('BADBOY-XMD pairing site online'));
