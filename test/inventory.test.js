'use strict';

var test = require('node:test');
var assert = require('node:assert/strict');
var inventory = require('../lib/inventory');
var orders = require('../lib/orders');

function product(stock, reserved) {
  return {
    id: 7,
    sku: 'TEA-007',
    name: 'Sample tea',
    hsn: '0902',
    price: 120,
    stock: stock,
    reserved: reserved
  };
}

function orderLine(qty) {
  // This is the line-item shape built by routes/orders.js.
  return {
    id: 7,
    sku: 'TEA-007',
    name: 'Sample tea',
    hsn: '0902',
    price: 120,
    qty: qty
  };
}

test('CURRENT BEHAVIOUR: inventory.check accepts qty equal to one sellable unit', function () {
  var result = inventory.check([product(1, 0)], [orderLine(1)]);

  assert.deepEqual(result, { ok: true });
});

test('CURRENT BEHAVIOUR: inventory.check rejects qty greater than one sellable unit', function () {
  var result = inventory.check([product(1, 0)], [orderLine(2)]);

  assert.equal(result.ok, false);
  assert.match(result.msg, /1 sellable available/);
});

test('CURRENT BEHAVIOUR: inventory.check accepts qty zero when one unit is sellable', function () {
  assert.deepEqual(inventory.check([product(1, 0)], [orderLine(0)]), { ok: true });
});

test('CURRENT BEHAVIOUR: inventory.check accepts qty one when stock is four and three are reserved', function () {
  assert.equal(inventory.getSellableStock(product(4, 3)), 1);
  assert.deepEqual(inventory.check([product(4, 3)], [orderLine(1)]), { ok: true });
});

test('CURRENT BEHAVIOUR: cancelling a pending order restores stock once for route-shaped lines', function () {
  var p = product(4, 1);
  var line = orderLine(1);
  var db = {
    products: [p],
    orders: [{
      id: 1001,
      status: 'pending',
      paymentMode: 'cash',
      customerId: null,
      items: [line],
      total: 120
    }],
    customers: []
  };

  var beforeOrder = { stock: p.stock, reserved: p.reserved };
  inventory.reserve(db.products, db.orders[0].items);
  var afterReserve = { stock: p.stock, reserved: p.reserved };
  var firstCancel = orders.cancel(db, 1001, 'characterization');
  var afterCancel = { stock: p.stock, reserved: p.reserved };
  var secondCancel = orders.cancel(db, 1001, 'characterization again');

  assert.deepEqual(beforeOrder, { stock: 4, reserved: 1 });
  assert.deepEqual(afterReserve, { stock: 3, reserved: 1 });
  assert.deepEqual(afterCancel, beforeOrder);
  assert.equal(firstCancel.ok, true);
  assert.deepEqual(secondCancel, { ok: false, error: 'Order #1001 is already cancelled' });
  assert.deepEqual({ stock: p.stock, reserved: p.reserved }, beforeOrder);
});

test('FIXED BEHAVIOUR: exact sellable quantity can be bought and cancellation restores stock once', function () {
  var p = product(4, 3);
  var line = orderLine(1);
  var db = {
    products: [p],
    orders: [{
      id: 1001,
      status: 'pending',
      paymentMode: 'cash',
      customerId: null,
      items: [line],
      total: 120
    }],
    customers: []
  };

  assert.deepEqual(inventory.check(db.products, [line]), { ok: true });
  inventory.reserve(db.products, db.orders[0].items);
  assert.deepEqual({ stock: p.stock, reserved: p.reserved }, { stock: 3, reserved: 3 });

  assert.equal(orders.cancel(db, 1001, 'fixed behavior check').ok, true);
  assert.deepEqual({ stock: p.stock, reserved: p.reserved }, { stock: 4, reserved: 3 });
  assert.deepEqual(orders.cancel(db, 1001, 'second attempt'), {
    ok: false,
    error: 'Order #1001 is already cancelled'
  });
  assert.deepEqual({ stock: p.stock, reserved: p.reserved }, { stock: 4, reserved: 3 });
});
