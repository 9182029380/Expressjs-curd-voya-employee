const express = require('express');
const router = express.Router();
const Employee=require('../models/Employee');
const mongoose = require("mongoose");

// Create a new employee
router.post('/', async (req, res) => {
    try {
        const employee = new Employee(req.body);
        const savedEmployee = await employee.save();
        res.status(201).json(savedEmployee);
    }catch (error) {
        res.status(400).json({message: error.message});
    }
});
router.get('/', async (req, res) => {
    try{
        const employee=await Employee.find();
        res.json(employee);
    }catch (error){
        res.status(500).json({message: error.message});
    }
});
router.get('/:id', async (req, res) => {
    try{
        const employee=await Employee.findById(req.params.id);
        if (!employee) return res.status(404).json({message: 'Employee not found'});
        res.json(employee);
    }catch (error){
        res.status(500).json({message: error.message});
    }
});
router.put('/:id', async (req, res) => {
    try{
        const updateemployee=await Employee.findByIdAndUpdate(req.params.id, req.body, {new: true});
        if (!updateemployee) return res.status(404).json({message: 'Employee not found'});
        res.json(updateemployee);
    }catch(error) {
        res.status(400).json({message: error.message});
    }
});
router.delete('/:id', async (req, res) => {
    try{
        const deleteemployee=await Employee.findByIdAndDelete(req.params.id);
        if(!deleteemployee) return res.status(404).json({message: 'Employee not found'});
        res.json({message: 'Employee deleted successfully'});
    }catch(error){
        res.status(500).json({message: error.message});
    }
})
router.get('/email/:email', async (req, res) => {
    try{
        const employee=await Employee.findOne({email: req.params.email});
        if (!employee) return res.status(404).json({message: 'Employee not found'});
        res.json(employee);
    }catch (error){
        res.status(500).json({message: error.message});
    }
});
router.post('/bulk', async (req, res) => {
    try{
        const employees = req.body;
        if(!Array.isArray(employees)|| employees.length===0)
            return res.status(400).json({message: 'Input should be an array of employees'});
        const emails=employees.map(emp=>emp.email);
        const uniqueEmails=new Set(emails);
        if(uniqueEmails.size!==emails.length)
            return res.status(400).json({message: 'Duplicate emails found in input'});
        const existingEmployees = await Employee.find({email: {$in: emails}});
        if(existingEmployees.length>0){
            const existingEmails=existingEmployees.map(emp=>emp.email);
            return res.status(400).json({message: 'Some emails already exist', existingEmails});
        }
        const savedEmployees = await Employee.insertMany(employees);
        res.status(201).json(savedEmployees);
    }catch(error){
        res.status(400).json({message: error.message});
    }
    // const session = await mongoose.startSession();
    // session.startTransaction();
    // try{
    //     const employees = req.body;
    //     if(!Array.isArray(employees)|| employees.length===0)
    //         return res.status(400).json({message: 'Input should be an array of employees'});
    //     const emails=employees.map(emp=>emp.email);
    //     const uniqueEmails=new Set(emails);
    //     if(uniqueEmails.size!==emails.length)
    //         return res.status(400).json({message: 'Duplicate emails found in input'});
    //     const existingEmployees = await Employee.find({email: {$in: emails}});
    //     if(existingEmployees.length>0){
    //
    //         throw new Error('Some emails already exist');
    //     }
    //     await Employee.insertMany(employees, {session});
    //     await session.commitTransaction();
    //     res.status(201).json({message: 'Employees created successfully'});
    // }catch (error){
    //     //rollback transaction if any error occurs
    //     await session.abortTransaction();
    //     res.status(400).json({message: error.message});
    // }
});
router.get('/salary/salary-range', async (req, res) => {
    try {
        const {min,max}=req.query;
        if(!min || !max) return res.status(400).json({message: 'Both min and max salary are required'});
        const employees = await Employee.find({ salary: { $gte:Number(min), $lte: Number(max) } })
            .select('name email ');
        //const filteredEmployees = employees.map(emp => ({ name: emp.name, salary: emp.salary }));
       res.json(employees);
    } catch (error) {
        res.status(500).json({ error: 'Failed to filter employees by salary' });
    }
});

module.exports = router;