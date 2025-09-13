const express = require('express');
const mongoose = require('mongoose');
const bodyParser = require('body-parser');
const path = require('path'); // For path operations
const Product = require('./models/product'); // Import the Product model

const app = express();
const PORT = process.env.PORT || 3000;

// Connect to MongoDB
mongoose.connect('mongodb://localhost:27017/productdb', {
    useNewUrlParser: true,
    useUnifiedTopology: true
})
.then(() => console.log('MongoDB Connected'))
.catch(err => console.error(err));

// Middleware
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Set EJS as the templating engine
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Serve static files (e.g., Bootstrap CSS/JS, custom CSS)
app.use(express.static(path.join(__dirname, 'public')));

// --- Website Routes ---

// Get all products and display to GUI (Home Page)
app.get('/', async (req, res) => {
    try {
        const products = await Product.find().sort({ ProductStoreCode: 1, ProductDate: -1 }); // Default sort for Q3
        res.render('index', { products, title: 'Product Management' });
    } catch (err) {
        res.status(500).send('Error fetching products: ' + err.message);
    }
});

// Show form to add a new product
app.get('/add', (req, res) => {
    res.render('add-product', { title: 'Add New Product' });
});

// Handle insertion of a new product from the website form
app.post('/products', async (req, res) => {
    try {
        const newProduct = new Product(req.body);
        await newProduct.save();
        res.redirect('/'); // Redirect to home page after successful insertion
    } catch (err) {
        let errorMessage = 'Error adding product.';
        if (err.code === 11000) {
            errorMessage = 'Product with this code already exists.';
        }
        res.render('add-product', {
            title: 'Add New Product',
            error: errorMessage,
            product: req.body // Pass back entered data
        });
    }
});

// Handle deletion of a product from the website
app.post('/products/delete/:productCode', async (req, res) => {
    try {
        const { productCode } = req.params;
        const deletedProduct = await Product.findOneAndDelete({ ProductCode: productCode });

        if (!deletedProduct) {
            // Optionally render an error page or redirect with a message
            return res.status(404).send('Product not found for deletion.');
        }
        res.redirect('/'); // Redirect to home page after successful deletion
    } catch (err) {
        res.status(500).send('Error deleting product: ' + err.message);
    }
});

// --- REST API Endpoints (from Q1) ---
// (You can keep these for backend interaction if needed, or remove if only GUI is used)

// Insert a new product (API)
app.post('/api/products', async (req, res) => { /* ... same as before ... */ });
// Delete a product by ProductCode (API)
app.delete('/api/products/:productCode', async (req, res) => { /* ... same as before ... */ });
// (Optional) Get all products API endpoint (useful for debugging/testing)
app.get('/api/products', async (req, res) => { /* ... same as before ... */ });


// Start the server
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
    console.log(`Website available at http://localhost:${PORT}`);
    // console.log(`API documentation:`);
    // console.log(`  POST /api/products - Insert new product (send JSON body)`);
    // console.log(`  DELETE /api/products/:productCode - Delete product`);
    // console.log(`  GET /api/products - Get all products`);
});