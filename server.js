const express = require('express')
const app = express()
const port = 4000
app.use(express.json());
const path = require('path');

app.get('/', (req, res) => {
  res.send('Hello World!')
})

app.listen(port, () => {
  console.log(`Example app listening on port ${port}`)
})

let orders = [
  { id: 1, customer: 'გიორგი', item: 'ხაჭაპური', price: 15, status: 'Completed' },
  { id: 2, customer: 'ნინო', item: 'პიცა მარგარიტა', price: 25, status: 'Preparing' },
  { id: 3, customer: 'დათო', item: 'ცეზარი', price: 18, status: 'Pending' }
];

app.get("/api/orders", (req, res) => {
res.status(200).json(orders);
})

app.get("/api/orders/:id", (req, res) => {
    const orderId = parseInt(req.params.id);
    const order = orders.find(o => o.id === orderId);
    if(order){ 
        res.status(200).json(order);
    } else {
        res.status(404).json({ error: 'Order not found' });
    }
})

app.get("/api/orders/status/:statusName", (req, res)=> {
    const statusName = req.params.statusName;
    const filteredOrders = orders.filter(o => o.status.toLowerCase() === statusName.toLowerCase());
    if(filteredOrders){ 
        res.status(200).json(filteredOrders);
    }else{ 
        res.status(404).json({ error: 'No orders found with the specified status' });
    }
})

app.get("/api/revenue", (req, res)=>{ 
    const filteredOrders = orders.filter(o => o.status.toLowerCase() === 'completed');
    const revenue = filteredOrders.reduce((total, order) => total + order.price, 0);
    if (revenue){
        res.status(200).json({ totalRevenue: revenue });
    }
}) 
app.post("/api/orders", (req, res)=>{ 
    const { customer, item, price,  } = req.body;
    if (!customer || !item || !price ) {
        return res.status(400).json({ error: 'Missing required fields' });
    }
    const newOrder = { id: Date.now(), customer, item, price, status: 'Pending' };
    orders.push(newOrder);
    res.status(201).json(newOrder);
});


app.put("/api/orders/:id", (req ,res)=>{ 
    const orderId = parseInt(req.params.id);
    const order = orders.find(o => o.id === orderId);
    if (!order) {
        return res.status(404).json({ error: 'Order not found' });
    }
    const { customer, item, price, status } = req.body;
    if (!customer || !item || !price || !status) {
        return res.status(400).json({ error: 'Missing required fields' });
    }if (status.toLowerCase() !== 'pending' && status.toLowerCase() !== 'preparing' && status.toLowerCase() !== 'completed') {
        return res.status(400).json({ error: 'Invalid status value' });
    }
    order.customer = customer;
    order.item = item;
    order.price = price;
    order.status = status;
    res.status(200).json(order);

})

app.patch("/api/orders/:id/status", (req , res)=>{ 
    const orderId = parseInt(req.params.id);
    const order = orders.find(o => o.id === orderId);
    if (!order) { 
        return res.status(404).json({ error: 'Order not found' });
    }
    const { status } = req.body;
    if (!status) {
        return res.status(400).json({ error: 'Missing status field' });
    }
    if (status.toLowerCase() !== 'pending' && status.toLowerCase() !== 'preparing' && status.toLowerCase() !== 'completed') {
        return res.status(400).json({ error: 'Invalid status value' });
    }
    order.status = status;
    res.status(200).json(order);

})

app.delete("/api/orders/:id", (req, res)=>{ 
    const orderId = parseInt(req.params.id);
    const order = orders.find(o => o.id === orderId);
    if (!order) {
        return res.status(404).json({ error: 'Order not found' });
    }
    orders = orders.filter(o => o.id !== orderId);
    res.status(200).json({ message: 'Order deleted successfully' });
});