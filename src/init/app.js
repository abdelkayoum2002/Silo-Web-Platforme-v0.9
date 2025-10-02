const express = require('express');
const bodyParser = require('body-parser');
const cookieParser = require('cookie-parser');
const path = require('path'); 
const apiRoutes = require('@routes_express/apiRoutes');
const routes = require('@routes_express/routes');
const {authenticate, errorHandler } = require('@middlewares_express/middlewears');

const app = express();

// Middleware
app.enable("trust proxy");
app.use(express.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(express.static('public'));

// Views
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, '../../views'));

// API routes 
app.use('/api', apiRoutes);

// Public / page routes
app.use('/', routes);

// Error handler (must be last)
app.use(errorHandler);

module.exports = app;