const express = require("express");
const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const app = express();
const jsonParser = express.json();

// 1. Описуємо схему (структуру) нашої книги
// [cite: 6-9]
const bookScheme = new Schema({
    title: String,
    author: String
}, { versionKey: false }); // versionKey: false прибирає поле __v, яке mongoose додає автоматично

// 2. Створюємо модель "Book" на основі схеми
// [cite: 12]
const Book = mongoose.model("Book", bookScheme);

app.use(express.static(__dirname + "/public"));

async function main() {
    try {
        // 3. Підключення через Mongoose
        // [cite: 11]
        await mongoose.connect("mongodb://localhost:27017/library");
        
        app.listen(3000, () => {
            console.log("Сервер очікує підключення...");
        });
    } catch(err) {
        return console.log(err);
    }
}

// Отримання всіх книг
app.get("/api/books", async function(req, res){
    // Використовуємо метод find моделі
    const books = await Book.find({});
    res.send(books);
});

// Отримання однієї книги за id
app.get("/api/books/:id", async function(req, res){
    const id = req.params.id;
    // Mongoose сам перетворить рядок id в ObjectId
    const book = await Book.findById(id);
    if(book) res.send(book);
    else res.sendStatus(404);
});

// Додавання книги
app.post("/api/books", jsonParser, async function (req, res) {
    if(!req.body) return res.sendStatus(400);
    
    const bookTitle = req.body.title;
    const bookAuthor = req.body.author;
    
    // Створюємо об'єкт моделі Book
    // [cite: 13-16]
    const book = new Book({title: bookTitle, author: bookAuthor});
    
    try {
        // Зберігаємо в БД
        // [cite: 17]
        const newBook = await book.save();
        res.send(newBook);
    } catch(err) {
        console.log(err);
        res.sendStatus(500);
    }
});

// Видалення книги
app.delete("/api/books/:id", async function(req, res){
    const id = req.params.id;
    // Використовуємо спеціальний метод Mongoose для видалення
    const result = await Book.findByIdAndDelete(id);
    if(result) res.send(result);
    else res.sendStatus(404);
});

// Оновлення книги
app.put("/api/books", jsonParser, async function(req, res){
    if(!req.body) return res.sendStatus(400);
    
    const id = req.body.id;
    const bookTitle = req.body.title;
    const bookAuthor = req.body.author;
    
    // {new: true} змушує повернути вже оновлений об'єкт, а не старий
    const result = await Book.findByIdAndUpdate(id, {title: bookTitle, author: bookAuthor}, {new: true});
    
    if(result) res.send(result);
    else res.sendStatus(404);
});

// Запуск
main();

// Обробка переривання (Ctrl+C)
process.on("SIGINT", async () => {
    await mongoose.disconnect();
    process.exit();
});