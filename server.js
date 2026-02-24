const express=require('express');
const mongoose=require('mongoose');
const cors=require('cors');
require('dotenv').config();
const app=express();
//middlewares
app.use(cors());
app.use(express.json());

//routes
const employeeRoutes=require('./routes/employeeRoutes');
app.use('/api/employees',employeeRoutes);

//connect to database
mongoose.connect('mongodb://localhost:27017/employeeDB')
    .then(()=>{
        console.log('Connected to MongoDB');
    })
    .catch((error)=>{
        console.log('Error connecting to MongoDB:', error);
    });
const port=5000;
app.listen(port, ()=>{
    console.log(`Server is running on http://localhost:${port}`);
} );
