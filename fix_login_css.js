const fs = require('fs');

const filePath = 'D:/001-project/AIProject/src/style/Login.css';
console.log(`Reading ${filePath}`);

try {
    let content = fs.readFileSync(filePath, 'utf8');
    const regex = /rgba\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*,\s*([0-9.]+)\s*\)/g;

    // Check if we find matches
    if (!regex.test(content)) {
        console.log("No rgba with spaces found.");
    } else {
        const newContent = content.replace(regex, 'rgba($1,$2,$3,$4)');
        fs.writeFileSync(filePath, newContent, 'utf8');
        console.log("Successfully replaced content.");
    }
} catch (err) {
    console.error("Error:", err);
}
