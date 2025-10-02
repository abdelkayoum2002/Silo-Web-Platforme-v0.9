const express = require('express');
const router = express.Router();
const { routeAuth } = require('@middlewares_express/middlewears');

//Middlewares
router.use(routeAuth);

// Public route
router.get('/', (req, res) => {
  res.render('login');
});
router.get('/dashboard', (req, res) => {
  res.render('dashboard',{welcome:null});
});
router.get('/system', (req, res) => {
  res.render('system');
});
router.get('/analytics', (req, res) => {
  res.render('analytics');
});
router.get('/SCADA', (req, res) => {
  res.render('scada');
});
router.get('/messages', (req, res) => {
  res.render('messages');
});
router.get('/settings', (req, res) => {
  res.render('settings_myprofile');
});
router.get('/settings/:setting', (req, res) => {
  const setting = req.params.setting;
  res.render(`settings_${setting}`);
});
router.get('/profile', (req, res) => {
  res.render('myprofile');
});
router.get("/pop/:page", (req, res) => {
  const page = req.params.page;
  res.render(`pop/${page}`, { msg: req.query.msg || null });
});
module.exports = router;