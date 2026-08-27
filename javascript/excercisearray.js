let img = [
    "https://i.pinimg.com/1200x/6e/54/c4/6e54c495ee72ea4abba4ea28833079ff.jpg",
    "https://i.pinimg.com/1200x/6e/54/c4/6e54c495ee72ea4abba4ea28833079ff.jpg",
    "https://i.pinimg.com/1200x/6e/54/c4/6e54c495ee72ea4abba4ea28833079ff.jpg",
    "https://i.pinimg.com/1200x/6e/54/c4/6e54c495ee72ea4abba4ea28833079ff.jpg",
    "https://i.pinimg.com/1200x/6e/54/c4/6e54c495ee72ea4abba4ea28833079ff.jpg",
    "https://i.pinimg.com/1200x/6e/54/c4/6e54c495ee72ea4abba4ea28833079ff.jpg",
    "https://i.pinimg.com/1200x/6e/54/c4/6e54c495ee72ea4abba4ea28833079ff.jpg",
    "https://i.pinimg.com/1200x/6e/54/c4/6e54c495ee72ea4abba4ea28833079ff.jpg",
    "https://i.pinimg.com/1200x/6e/54/c4/6e54c495ee72ea4abba4ea28833079ff.jpg",
    "https://i.pinimg.com/1200x/6e/54/c4/6e54c495ee72ea4abba4ea28833079ff.jpg",
    "https://i.pinimg.com/1200x/6e/54/c4/6e54c495ee72ea4abba4ea28833079ff.jpg",
    "https://i.pinimg.com/1200x/6e/54/c4/6e54c495ee72ea4abba4ea28833079ff.jpg",
    "https://i.pinimg.com/1200x/6e/54/c4/6e54c495ee72ea4abba4ea28833079ff.jpg",
];
document.write(`
    <ul style="display: flex; list-style: none; padding: 0; gap: 10px;">
`);
let targetIndex = 0; 

img.forEach((value, index) => {
    if (index < 3) { 
        document.write(`
            <ul>
                <li>
                    <img src="${value}" width="150">
                </li>
            </ul>
        `);
    }
});