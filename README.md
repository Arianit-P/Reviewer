# Reviewer

## Overview

Reviewer is a browser-based tracker for movies, TV-series and books. It is built as a single-page application (SPA) using HTML5, CSS3, JavaScript and jQuery. Entries are stored locally in the browser with the IndexedDB API, and navigation is handled with the History API, so the page never reloads and the browser's back/forward buttons work as expected.

The home page features a slideshow of all cover images, three lists (one per media type) and a drop-down navigation menu. Selecting an entry opens a preview of all its information next to a form, which can be used to edit it.

## Author

- **Arianit Paso**

## Features

- Adds new entries (movies, TV-series or books) through a form with drag-and-drop cover image upload.
- Stores all entries locally in the browser using IndexedDB.
- Displays a looping slideshow of all cover images on the home page.
- Lists every entry in three separate lists, one for each media type.
- Provides a drop-down navigation menu which works with hover on desktop and click on touch devices.
- Shows a detailed preview of an entry, including other entries in the same franchise as clickable cover images.
- Edits an existing entry by changing the form next to the preview and submitting it.
- Supports forward/back navigation without page reloads using the History API.
- Validates the form and alerts the user about the first missing field.

## Requirements

- A modern web browser with IndexedDB and History API support (Chrome, Firefox, Edge, Safari).
- jQuery 3.7.1 (included in the project as `jquery-3.7.1.js`).

No server or build step is needed.

## Project Structure

- `index.html` – Redirects to the home page.
- `Home.html` – The single page of the application.
- `Css.css` – Styling and slideshow animation.
- `Javascript.js` – Application logic.
- `jquery-3.7.1.js` – jQuery library.
- `beskrivning.pdf` – Full project description, development process and pseudocode.

## Setup and Running the Application

1. **Clone the Repository**

   Clone or download this repository to your local machine.

   `git clone <repository-url>`

2. **Check the Files**

   Make sure all files are kept in the same folder, and that the jQuery file is named `jquery-3.7.1.js` since `Home.html` loads it by that name.

3. **Open the Application**

   Open `index.html` (or `Home.html`) in your browser. The application starts empty.

4. **Add Your First Entry**

   Click **Add Entry** in the navigation bar and fill in the form:
   - Type, title, franchise, date viewed, description, status and rating.
   - Drag and drop a cover image onto the image area.
   - Press **Submit**.

   For the slideshow to look like a seamless loop, 5–7 entries are recommended (6 on a 1080p screen, 7 on a 1440p screen).

## Usage

- **Open an entry** by clicking a cover in the slideshow, an item in the drop-down menu or an item in one of the three lists.
- **Edit an entry** by changing the values in the form next to the preview and pressing **Submit**.
- **Browse a franchise** by clicking one of the cover images below the preview.
- **Go back** using the Home button or the browser's back/forward buttons.

## Known Limitations

- Data is stored only in the browser's IndexedDB. Clearing site data removes all entries, and they are not shared between browsers or devices.
- The title is used as the database key, so two entries cannot share the same title.
- All form fields, including the cover image, are required.
- The layout is designed for desktop screens, with no dedicated mobile layout.

## Documentation

For the development process, prototype sketches, function tree and pseudocode of the main functions, see [`beskrivning.pdf`](beskrivning.pdf).

## Contributing

Contributions to Reviewer are welcome! If you have suggestions or encounter issues, please feel free to open an issue or create a pull request on the repository.

## License

This project is open-source and available under the MIT License.
