// Learning archive: this in-memory implementation is not used by the API.
let products = [
  {
    "id": 1,
    "name": "Wireless Bluetooth Mouse",
    "category": "Electronics",
    "price": 799,
    "stock": 45
  },
  {
    "id": 2,
    "name": "Mechanical Gaming Keyboard",
    "category": "Electronics",
    "price": 3499,
    "stock": 18
  },
  {
    "id": 3,
    "name": "Cotton Crew Neck T-Shirt",
    "category": "Clothing",
    "price": 499,
    "stock": 100
  },
  {
    "id": 4,
    "name": "Slim Fit Denim Jeans",
    "category": "Clothing",
    "price": 1899,
    "stock": 32
  },
  {
    "id": 5,
    "name": "Noise Cancelling Wireless Headphones",
    "category": "Electronics",
    "price": 6999,
    "stock": 12
  },
  {
    "id": 6,
    "name": "Data Structures and Algorithms Handbook",
    "category": "Books",
    "price": 650,
    "stock": 25
  },
  {
    "id": 7,
    "name": "System Design Interview Guide",
    "category": "Books",
    "price": 1250,
    "stock": 15
  },
  {
    "id": 8,
    "name": "Running Sports Shoes",
    "category": "Footwear",
    "price": 2499,
    "stock": 20
  },
  {
    "id": 9,
    "name": "Casual Canvas Sneakers",
    "category": "Footwear",
    "price": 1199,
    "stock": 40
  },
  {
    "id": 10,
    "name": "USB-C Fast Charging Cable",
    "category": "Electronics",
    "price": 299,
    "stock": 80
  }
];


export const getAllProducts = (query) => {

    let result = [...products];

    // 1. Search
    if (query.search) {

        const searchTerm = query.search.toLowerCase();

        result = result.filter(product =>
            product.name.toLowerCase().includes(searchTerm)
        );

    }

    // 2. Category filter
    if (query.category) {

        result = result.filter(product =>
            product.category.toLowerCase() ===
            query.category.toLowerCase()
        );

    }

    // 3. Minimum price
    if (query.minPrice !== undefined) {

        result = result.filter(product =>
            product.price >= query.minPrice
        );

    }

    // 4. Maximum price
    if (query.maxPrice !== undefined) {

        result = result.filter(product =>
            product.price <= query.maxPrice
        );

    }

    // 5. Sorting
    if (query.sort === "price_asc") {

        result.sort((a, b) => a.price - b.price);

    } else if (query.sort === "price_desc") {

        result.sort((a, b) => b.price - a.price);

    } else if (query.sort === "newest") {

        result.sort((a, b) => b.id - a.id);

    }

    // 6. Pagination
    const totalProducts = result.length;

    const startIndex = (query.page - 1) * query.limit;

    const paginatedProducts = result.slice(
        startIndex,
        startIndex + query.limit
    );

    return {
        products: paginatedProducts,
        totalProducts
    };

};

export const getProductById = (id) => {
    return products.find(product => product.id === Number(id));
};

export const createProduct = (productData) => {

    const newProduct = {
        id: Date().now,
        ...productData
    };

    products.push(newProduct);

    return newProduct;
};

export const updateProduct = (id, productData) => {

    const index = products.findIndex(
        product => product.id === Number(id)
    );

    if (index === -1) {
        return null;
    }

    products[index] = {
        ...products[index],
        ...productData
    };

    return products[index];
};

export const patchProduct = (id, updates) => {
    const product = products.find(p => p.id === Number(id));

    if (!product) {
        return null;
    }

    if ("name" in updates) {
        product.name = updates.name.trim();
    }

    if ("price" in updates) {
        product.price = updates.price;
    }

    if ("category" in updates) {
        product.category = updates.category.trim();
    }

    if ("stock" in updates) {
        product.stock = updates.stock;
    }

    return product;
};




export const deleteProduct = (id) => {

    const index = products.findIndex(
        product => product.id === Number(id)
    );

    if (index === -1) {
        return null;
    }

    const deletedProduct = products.splice(index, 1)[0];

    return deletedProduct;
};