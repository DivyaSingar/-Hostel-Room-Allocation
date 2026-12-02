const express=require('express'),mongoose=require('mongoose'),cors=require('cors');
const app=express();app.use(cors());app.use(express.json());app.use(express.static('public'));
mongoose.connect('mongodb://127.0.0.1:27017/hostel').then(()=>console.log('MongoDB connected')).catch(e=>console.log('Mongo error',e.message));
const h=f=>(req,res)=>f(req,res).catch(e=>res.status(500).json({error:e.message}));

const Room=mongoose.model('Room',new mongoose.Schema({number:{type:String,unique:true},capacity:Number,type:String,students:[String]}));
app.post('/api/rooms',h(async(req,res)=>{
  const {number,capacity,type}=req.body;
  if(!number||!capacity) return res.status(400).json({error:'Room number and capacity required'});
  if(await Room.findOne({number})) return res.status(409).json({error:'Room already exists'});
  res.json(await Room.create({number,capacity,type}));
}));
app.get('/api/rooms',h(async(req,res)=>res.json(await Room.find().sort({number:1}))));
app.post('/api/rooms/:id/allocate',h(async(req,res)=>{
  const r=await Room.findById(req.params.id);
  const s=(req.body.student||'').trim();
  if(!r) return res.status(404).json({error:'Room not found'});
  if(!s) return res.status(400).json({error:'Student name required'});
  if(r.students.length>=r.capacity) return res.status(400).json({error:'Room is full'});
  if(r.students.includes(s)) return res.status(400).json({error:'Student already in this room'});
  r.students.push(s);await r.save();res.json(r);
}));

app.listen(5000,()=>console.log('Server running: http://localhost:5000'));
