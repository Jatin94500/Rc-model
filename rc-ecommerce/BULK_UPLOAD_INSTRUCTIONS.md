# Bulk Product Upload Instructions

## How to Use

1. Go to **Admin Panel** → **Product Management**
2. Click **"Bulk Upload"** button
3. Select your CSV or JSON file
4. Products will be automatically added to the database

## File Formats Supported

- **CSV** (.csv)
- **JSON** (.json)

## CSV Format

Use the template: `BULK_UPLOAD_TEMPLATE.csv`

### Required Fields:
- `name` - Product name
- `category` - planes, helicopters, drones, cars, controllers, parts, batteries, motors
- `price` - Sale price (number)
- `description` - Product description

### Optional Fields:
- `originalPrice` - Original price before discount
- `discount` - Discount percentage (0-100)
- `stock` - Stock quantity (default: 0)
- `image` - Main product image URL (leave empty to add later)
- `inStock` - true/false
- `featured` - true/false
- `trending` - true/false
- `highlights` - Separate with | (pipe symbol)
- `whatsInBox` - Separate with | (pipe symbol)
- `services` - Separate with | (pipe symbol)
- `warrantyPeriod` - e.g., "1 Year"
- `warrantyCovered` - e.g., "Manufacturing Defects"
- `warrantyNotCovered` - e.g., "Physical Damage"
- `videoUrl` - YouTube or product video URL
- `sellerName` - Seller name (default: Wing Hobbies Official)

### CSV Example:
```csv
name,category,price,originalPrice,discount,stock,description,image,inStock,featured
RC Plane F22,planes,2999,3999,25,50,High-speed fighter jet,,true,true
RC Helicopter,helicopters,4999,5999,17,30,Professional helicopter,,true,false
```

## JSON Format

Use the template: `BULK_UPLOAD_TEMPLATE.json`

### JSON Example:
```json
[
  {
    "name": "RC Plane F22 Raptor",
    "category": "planes",
    "price": 2999,
    "originalPrice": 3999,
    "discount": 25,
    "stock": 50,
    "description": "High-speed RC fighter jet",
    "image": "",
    "inStock": true,
    "featured": true,
    "highlights": ["Aerobatic", "Long flight time"],
    "whatsInBox": ["1x RC Plane", "1x Remote", "1x Battery"]
  }
]
```

## Adding Images Later

1. Upload products without images (leave `image` field empty)
2. After upload, click **"Edit"** button on each product
3. Upload images using the image uploader
4. Save the product

## Tips

- For CSV: Use pipe symbol `|` to separate multiple items in highlights, whatsInBox, services
- For JSON: Use arrays for highlights, whatsInBox, services
- Leave image field empty if you want to add images later via edit
- Stock will be set to 0 if not provided
- Products without images will show placeholder until you edit and add images

## Categories Available

- planes
- helicopters
- drones
- cars
- controllers
- parts
- batteries
- motors
