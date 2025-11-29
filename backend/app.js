require('dotenv').config();
const createError = require('http-errors');
const express = require('express');
const path = require('path');
const cookieParser = require('cookie-parser');
const logger = require('morgan');
const cors = require('cors');

const app = express();

// Routers
const usersRouter = require('./routes/users.routes');
const uploadRouter = require('./routes/upload.routes');
const emailRouter = require('./routes/send-email.routes');
const brandingRouter = require('./routes/branding.routes');
const branchRouter = require('./routes/branch.routes');
const currencyRouter = require('./routes/currency.routes');
const loginRouter = require('./routes/login.routes');
const verifyRouter = require('./routes/verify.routes');
const customerRouter = require("./routes/customers.routes");
const findByAccountRouter = require("./routes/findByAccount.routes");
const transactionRouter = require("./routes/transaction.routes");

// View engine (optional)
app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'jade');

// Middlewares
const corsOrigin = process.env.CORS_ORIGIN || '*';
app.use(cors({ origin: corsOrigin }));
app.use(logger('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());
app.use(express.static(path.join(__dirname, 'public')));

// Public routes
app.use('/api/login', loginRouter);
app.use('/api/verify-token', verifyRouter);

// Protected / resource routes
app.use('/api/users', usersRouter);
app.use('/api/send-email', emailRouter);
app.use('/api/upload', uploadRouter);
app.use('/api/branding', brandingRouter);
app.use('/api/branch', branchRouter);
app.use('/api/currency', currencyRouter);
app.use('/api/customers', customerRouter);
app.use('/api/find-by-account', findByAccountRouter);
app.use('/api/transaction', transactionRouter);

// static
app.use(express.static(path.join(__dirname, 'public')));
app.use("/bankImages", express.static(path.join(__dirname, "public/bankImages")));

// 404 handler comes after this
app.use(function (req, res, next) {
  next(createError(404, 'Not Found'));
});


// Error handler
app.use(function (err, req, res, next) {
  const isDev = req.app.get('env') === 'development';

  if (req.accepts('json')) {
    return res.status(err.status || 500).json({
      message: err.message || 'Internal Server Error',
      ...(isDev ? { error: err } : {}),
    });
  }

  res.status(err.status || 500);
  res.render('error');
});


module.exports = app;
