let count = parseInt(prompt("Please enter number of students:"));

document.write(`<h2>ETEC CENTER</h2>`);

document.write(`
    <table border="2px" style="border-collapse: collapse; text-align: center; width: 100%;">
        <thead>
            <tr>
                <th>លេខរៀង</th>
                <th>ឈ្មោះ</th>
                <th>PHP</th>
                <th>HTML</th>
                <th>CSS</th>
                <th>Bootstrap</th>
                <th>ពិន្ទុសរុប</th>
                <th>មធ្យមភាគ</th>
                <th>និទ្ទេស</th>
            </tr>
        </thead>
        <tbody>
`);

for (let i = 1; i <= count; i++) {
    alert(`បញ្ចូលព័ត៌មានសិស្សទី ${i}`);
    
    const id = prompt(`Enter ID (លេខរៀង) សិស្សទី ${i}:`);
    let name = prompt(`Enter Name (ឈ្មោះ) សិស្សទី ${i}:`);
    let php = parseFloat(prompt(`Enter PHP score សម្រាប់ ${name}:`));
    let html = parseFloat(prompt(`Enter HTML score សម្រាប់ ${name}:`));
    let css = parseFloat(prompt(`Enter CSS score សម្រាប់ ${name}:`));
    let bootstrap = parseFloat(prompt(`Enter Bootstrap score សម្រាប់ ${name}:`));

    let total = php + html + css + bootstrap;
    let average = total / 4;

    let grade = "";
    if (average >= 90) grade = "A";
    else if (average >= 80) grade = "B";
    else if (average >= 70) grade = "C";
    else if (average >= 60) grade = "D";
    else if (average >= 50) grade = "E";
    else grade = "F";

    document.write(`
        <tr>
            <td>${id}</td>
            <td>${name}</td>
            <td>${php}</td>
            <td>${html}</td>
            <td>${css}</td>
            <td>${bootstrap}</td>
            <td>${total}</td>
            <td>${average}</td>
            <td>${grade}</td>
        </tr>
    `);
}

document.write(`
        </tbody>
    </table>
`);