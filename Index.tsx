<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<title>SkipTrace Pro</title>
<meta name="viewport" content="width=device-width, initial-scale=1.0">

<script src="https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js"></script>

<style>
body{
font-family: Arial;
background:#f5f5f5;
margin:0;
}

header{
background:white;
padding:15px 30px;
border-bottom:1px solid #ddd;
display:flex;
justify-content:space-between;
align-items:center;
}

h1{
margin:0;
}

.container{
max-width:1100px;
margin:auto;
padding:30px;
}

.upload{
border:2px dashed #aaa;
padding:40px;
text-align:center;
background:white;
cursor:pointer;
}

.controls{
margin:20px 0;
display:flex;
gap:10px;
}

input,select{
padding:10px;
}

table{
width:100%;
border-collapse:collapse;
background:white;
}

th,td{
padding:10px;
border-bottom:1px solid #eee;
text-align:left;
}

button{
padding:10px 15px;
background:#2563eb;
color:white;
border:none;
cursor:pointer;
}

.stats{
margin-bottom:20px;
font-weight:bold;
}
</style>
</head>

<body>

<header>
<h1>SkipTrace Pro</h1>
<div>
<button onclick="exportExcel()">Export</button>
<button onclick="clearData()">Clear</button>
</div>
</header>

<div class="container">

<div class="upload">
<input type="file" id="fileInput">
<p>Upload Excel / CSV File</p>
</div>

<div class="controls">
<input type="text" id="search" placeholder="Search address or owner">
</div>

<div class="stats" id="stats"></div>

<table id="table">
<thead>
<tr>
<th>Address</th>
<th>Owner</th>
<th>Mailing Address</th>
<th>ZIP</th>
<th>PIN</th>
</tr>
</thead>
<tbody></tbody>
</table>

</div>

<script>

let records = []

document.getElementById("fileInput").addEventListener("change", handleFile)

function handleFile(e){

const file = e.target.files[0]
const reader = new FileReader()

reader.onload = function(evt){

const data = new Uint8Array(evt.target.result)
const workbook = XLSX.read(data,{type:'array'})
const sheet = workbook.Sheets[workbook.SheetNames[0]]

records = XLSX.utils.sheet_to_json(sheet)

renderTable(records)

}

reader.readAsArrayBuffer(file)

}

function renderTable(data){

const tbody = document.querySelector("#table tbody")
tbody.innerHTML = ""

data.forEach(r=>{

const row = document.createElement("tr")

row.innerHTML = `
<td>${r.propertyAddress || ""}</td>
<td>${r.ownerName || ""}</td>
<td>${r.mailingAddress || ""}</td>
<td>${r.zipCode || ""}</td>
<td>${r.pin || ""}</td>
`

tbody.appendChild(row)

})

document.getElementById("stats").innerText =
data.length + " records loaded"

}

document.getElementById("search").addEventListener("input",function(){

const q = this.value.toLowerCase()

const filtered = records.filter(r=>
(r.propertyAddress || "").toLowerCase().includes(q) ||
(r.ownerName || "").toLowerCase().includes(q)
)

renderTable(filtered)

})

function exportExcel(){

const ws = XLSX.utils.json_to_sheet(records)
const wb = XLSX.utils.book_new()

XLSX.utils.book_append_sheet(wb,ws,"Data")

XLSX.writeFile(wb,"skiptrace_results.xlsx")

}

function clearData(){

records = []
renderTable(records)

}

</script>

</body>
</html>
