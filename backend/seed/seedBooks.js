import fs from 'fs/promises'

const API = 'http://localhost:5000/api'
const F = { H: 'Hardcover', P: 'Paperback', E: 'E-Book' }

// title, author, category, formats, copies, description
const books = [
  ['The Great Gatsby', 'F. Scott Fitzgerald', 'Fiction', 'HP', 4, 'A novel about wealth and lost love.'],
  ['Pride and Prejudice', 'Jane Austen', 'Fiction', 'PE', 5, 'A classic story of manners and marriage.'],
  ['1984', 'George Orwell', 'Fiction', 'PE', 3, 'Life under total surveillance.'],
  ['The Hobbit', 'J.R.R. Tolkien', 'Fiction', 'HPE', 6, 'A hobbit goes on a dangerous quest.'],
  ['To Kill a Mockingbird', 'Harper Lee', 'Fiction', 'P', 0, 'A child sees injustice in her town.'],
  ['Steve Jobs', 'Walter Isaacson', 'Non-Fiction', 'HE', 2, 'Biography of the Apple co-founder.'],
  ['Becoming', 'Michelle Obama', 'Non-Fiction', 'HPE', 4, 'A memoir by a former First Lady.'],
  ['Atomic Habits', 'James Clear', 'Non-Fiction', 'PE', 7, 'Self-help on building good habits.'],
  ['Sapiens', 'Yuval Noah Harari', 'Non-Fiction', 'HP', 3, 'A short history of humankind.'],
  ['Deep Work', 'Cal Newport', 'Non-Fiction', 'PE', 0, 'Advice on focused work.'],
  ['Clean Code', 'Robert C. Martin', 'Academic', 'PE', 5, 'Writing readable software.'],
  ['Introduction to Algorithms', 'Cormen et al.', 'Academic', 'H', 2, 'A standard algorithms textbook.'],
  ['Eloquent JavaScript', 'Marijn Haverbeke', 'Academic', 'PE', 6, 'Learning programming with JavaScript.'],
  ['Calculus', 'James Stewart', 'Academic', 'H', 3, 'A widely used calculus textbook.'],
  ['Campbell Biology', 'Urry et al.', 'Academic', 'HE', 2, 'A university biology textbook.'],
  ['Watchmen', 'Alan Moore', 'Comics', 'HP', 3, 'A darker take on superheroes.'],
  ['Maus', 'Art Spiegelman', 'Comics', 'P', 4, 'A graphic memoir about the Holocaust.'],
  ['Persepolis', 'Marjane Satrapi', 'Comics', 'PE', 2, 'Growing up during the Iranian Revolution.'],
  ['Bone', 'Jeff Smith', 'Comics', 'P', 5, 'A fantasy adventure comic.'],
  ['V for Vendetta', 'Alan Moore', 'Comics', 'HP', 0, 'A masked rebel fights a dictatorship.'],
]

const login = await fetch(`${API}/auth/login`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ email: 'test@example.com', password: 'test1234' }),
})
const { token } = await login.json()
if (!token) throw new Error('Login failed. Register the test user first.')

const covers = (await fs.readdir('seed/covers')).filter((f) => /\.(jpe?g|png)$/i.test(f))
if (!covers.length) throw new Error('Add images to seed/covers first.')

for (const [i, [title, author, category, formats, copies, description]] of books.entries()) {
  const file = covers[i % covers.length]
  const type = file.toLowerCase().endsWith('png') ? 'image/png' : 'image/jpeg'

  const form = new FormData()
  Object.entries({ title, author, category, description, availableCopies: copies })
    .forEach(([key, value]) => form.append(key, value))
  for (const code of formats) form.append('formats', F[code])
  form.append('cover', new Blob([await fs.readFile(`seed/covers/${file}`)], { type }), file)

  const res = await fetch(`${API}/books`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
    body: form,
  })
  console.log(res.status, title)
}