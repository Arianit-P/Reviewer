//My javascript code for creating a SPA website which keeps track locally of movies, tv-series, and books which the user adds. They are stored in the browser using indexedDB and the site 
//features a drop down meny, a slideshow, respective lists for each media type and history API for forwarding/backwarding. Adding new entries is done through a form which includes a 
//drag and drop area for images. Clicking on a slide show image, or a media-entry in the dropdownmeny/list will open the series in a window where it's information is displayed. 
//Alongside the preview window, the form will be there as well, including all of it's information, and changing the form information will also change the entries information 
//(when the submit button is pressed). The change is also displayed in real-time to emulate the SPA functionality.     



//Jquery 'method' which I use for the dropdownmenu. It has two modes, one click and one hover depending on if the device supports hovering. On hover mode, if the mouse enters on the category menu, 
//it will drop down the listing of different media entries. This behaviour is achieved by passing around the show class. If the mouse leaves the category, or media-listing, the fields will have
//the show class removed and be invisible. Also, clicking on a media entry will remove the class show as well
const deviceSupportsHovering = window.matchMedia("(hover: hover)").matches;

$(".dropDownMenuCategory").each(function () {
    const $media = $(this);
    const $listing = $media.find(".Listing");
    const $title = $media.find(".dropDownMenuCategory");

    //
    if (deviceSupportsHovering === false) {
        $title.on("click", function (event) {
            event.preventDefault();
            $(".Listing").not($listing).removeClass("show");
            $listing.toggleClass("show");
        });

        $(document).on("click", function () {
            $(".Listing").removeClass("show");
        });
    }


    if (deviceSupportsHovering === true) {
        $media.on("mouseenter", function () {
            $listing.addClass("show");
        })

        $media.on("mouseleave", function () {
            if (!$listing.is(":hover")) {
                $listing.removeClass("show");
            }
        });
    }

    $listing.on("click", function () {
        $(".Listing").removeClass("show");
    });

});

//The indexedDB logic. It creates the database which uses the title property as the sorting key. 
let database;
const request = indexedDB.open("List", 1);

request.addEventListener("upgradeneeded", (event) => {
    database = event.target.result;
    if (!database.objectStoreNames.contains("List")) {
        database.createObjectStore("List", { keyPath: "title" });
    }
});

//This is run when the database has been successfully expanded. it will reassign the old values on top of the new one, as well as call these four additional functions, which help emulate
//the SPA functionality which I planned for.
request.onsuccess = function (event) {
    database = event.target.result;
    updateNavigation();
    mediaColumns();
    slideShow();
    loadFranchiseOptions();

}

//The function used to add new entries to my database. A transaction is made to the object store which on success will add the new object. The object consists of values taken 
//from the form element. Specifically it includes a type (movie/book/tv-series), title, franchiseTitle, dateViewed, description, status, rating and an imagefile. 
//Additionally it includes the date which the object was added to the database. Lastly, the form has 2 franchise listings, a userinput which the user can type a new entry 
//and a listing consisting of all the franchise titles which are in the database.
//therefore, when adding the franchise, if the user input is empty I use the franchise listing option, or if the user has typed something then that is used instead
//I also check that the user has filled the whole form with the checkForInputs() method, and if the media entry has been added successfully I call the methods updateNavigation(), 
//mediaColumns(), slideShow(), and loadFranchiseOptions() which repopulate their respective elements so that the SPA logic is achieved and there is no need to refresh the browser
function addEntry() {
    const transaction = database.transaction("List", "readwrite");
    const list = transaction.objectStore("List");

    const type = document.getElementById("type").value;
    const title = document.getElementById("title").value;
    let franchise = null;
    if (franchiseUserInput.value === "") {
        franchise = franchiseSelectOption.value;
    } else if (franchiseUserInput.value !== "") {
        franchise = franchiseUserInput.value
    }
    const dateViewed = document.getElementById("dateViewed").value;
    const description = document.getElementById("description").value;
    const status = document.getElementById("status").value;
    const rating = document.getElementById("rating").value;
    const entryDate = Date();

    if (!checkForInputs()) {
        return;
    }

    const mediaEntry = {
        type: type,
        title: title,
        franchise: franchise,
        dateViewed: dateViewed,
        description: description,
        status: status,
        rating: rating,
        image: imageFile,
        entryCreation: entryDate,
    }

    const save = list.add(mediaEntry);
    save.onsuccess = function () {
        alert("Sucessfully added entry");
        updateNavigation();
        mediaColumns();
        slideShow();
        loadFranchiseOptions();
    }
}


//These three variables alongside the two eventListeners are responsible for the drag and drop feature which I have in the form. a fileReader() is used to read the image file and display it.
const drag = document.getElementById("dragArea");
const photo = document.getElementById("mediaPhoto");
let imageFile = null;

drag.addEventListener("drop", function (event) {
    event.preventDefault();
    const file = event.dataTransfer.files[0];
    imageFile = file;
    const reader = new FileReader();

    reader.onload = function (event) {
        photo.src = event.target.result;
        photo.classList.remove("hide");
        drag.style.backgroundColor = "rgba(0, 0, 0, 0)";
    }
    reader.readAsDataURL(file);

})
drag.addEventListener("dragover", function (event) {
    event.preventDefault();
})


//The submit button in my form. The form can be used in two different ways, first by itself to add new entries, and secondly alongside the preview window to change the currently
//displayed entries information. Therefore, I run an if-statement which says that if the information between the form and the preview window is not the same (compareFormAndPreview() 
//returns the opposite), then the old listing needs to be deleted and the new one needs to be added. I keep track of both the preview title and the form title because if the 
//form titles changes, then the history logic which uses the history API breaks. In case the title changes, the current history state is replaced with a new one,
//featuring the new entry instead. Otherwise I get 'undefined' problems when going backwards/forwards since I delete the old entry. Lastly, a request to the database 
//is done as well so that the preview window can display the information in real time.
const submitButton = document.getElementById("submit");
submitButton.addEventListener("click", function (event) {
    event.preventDefault();
    if (compareFormAndPreview()) {
        const previewTitle = document.getElementById("previewTitle").textContent;
        const formTitle = document.getElementById("title").value;
        const deletionTransaction = database.transaction("List", "readwrite");
        const list = deletionTransaction.objectStore("List");
        list.delete(previewTitle);

        addEntry();

        const previewTransaction = database.transaction("List", "readonly");
        const newList = previewTransaction.objectStore("List");
        const request = newList.get(formTitle);
        request.onsuccess = function (event) {
            previewMedia(event.target.result, false);
            history.replaceState({view: "preview", lastTitle: formTitle}, "");
        }
    } else{
        addEntry();
    }

});

//The function used to showcase media entries in the preview window when an image/listing is pressed. it takes an object from the database as well as a boolean for the history API logic. 
//On default it's true which means that a new state should be pushed to the history. When navigating forward/backwards it's false so that no extra state entries are added to the history.
//The first two lines in the method are for the history management. The first line keeps track of the media title using a global variable while the second line calls the method 
//switchView(view, shouldPush), which is responsible for pushing new states to the history as well as managing which html elements should be displayed at a time. 
//The rest of the method is linking DOM references to variables and using the .textContent to display the targeted medias information in the window. 
//The last two method calls are for specifically populating the franchise list and displaying the medias information in the side form 
function previewMedia(media, shouldPush = true) {
    titleForHistoryState = media.title;
    switchView("preview", shouldPush);
    const previewPage = document.getElementById("previewView");
    const picture = document.getElementById("previewPicture");
    const type = document.getElementById("previewType");
    const title = document.getElementById("previewTitle");
    const franchise = document.getElementById("previewFranchise");
    const date = document.getElementById("previewDate");
    const description = document.getElementById("previewDescription");
    const status = document.getElementById("previewStatus");
    const rating = document.getElementById("previewRating");

    previewPage.classList.remove("hide");
    URL.revokeObjectURL(picture.src);
    picture.src = URL.createObjectURL(media.image);
    type.textContent = media.type;
    title.textContent = media.title;
    franchise.textContent = media.franchise;
    date.textContent = media.dateViewed;
    description.textContent = media.description;
    status.textContent = media.status;
    rating.textContent = media.rating;
    findFranchises(media);
    editMedia(media);

}

//The function used to update the drop down meny (<nav>). It does a readonly request to the database to get all the entries. First of all it empties all the media listings, then on successful 
//database requests, it will populate the meny by creating an <a> element and a href value. Although they are not used since I am employing SPA logic and therefore call .preventDefault() on 
//each one, they provide more semantic value than having <p> elements. A .forEach() is run to seperate all the different media entries into their respective types (movie/book/tv-series), 
//before lastly being appended to the menu and an eventlistener being added which on click will call the previewMedia(media) method.
function updateNavigation() {
    const transaction = database.transaction("List", "readonly");
    const list = transaction.objectStore("List");
    const request = list.getAll();

    let movieList = document.getElementById("movieList");
    let bookList = document.getElementById("bookList");
    let seriesList = document.getElementById("seriesList");

    movieList.innerHTML = "";
    bookList.innerHTML = "";
    seriesList.innerHTML = "";

    request.onsuccess = function (event) {
        const mediaList = event.target.result;
        mediaList.forEach(entry => {
            const navigationLink = document.createElement("a");
            navigationLink.href = "#" + entry.title;
            navigationLink.textContent = entry.title;

            if (entry.type === "Movie") {
                movieList.appendChild(navigationLink);
            } else if (entry.type === "Book") {
                bookList.appendChild(navigationLink);
            } else {
                seriesList.appendChild(navigationLink);
            }

            navigationLink.addEventListener("click", function (event) {
                event.preventDefault();
                previewMedia(entry);
            });
        });
    }
}


//The function used to populate the media lists. It works similarly to the updateNavigation() by making a .getAll() call to the database, reseting each list data, and then repopulating 
//them from the beginning by doing a .forEach(). Inside the .forEach(), each entry is inserted into a newly created <li> element, and the entries title, rating and status are inserted. 
//Then, depending on the entry type, they are seperated into their respective caterogies and each <li> element is given an eventListener which on click will call previewMedia()
function mediaColumns() {
    const transaction = database.transaction("List", "readonly");
    const list = transaction.objectStore("List");
    const request = list.getAll();

    let movieColumn = document.getElementById("movieColumn");
    let bookColumn = document.getElementById("bookColumn");
    let seriesColumn = document.getElementById("seriesColumn");

    movieColumn.innerHTML = "";
    bookColumn.innerHTML = "";
    seriesColumn.innerHTML = "";

    request.onsuccess = function (event) {
        const mediaList = event.target.result;
        mediaList.forEach(entry => {
            const listItem = document.createElement("li");
            listItem.textContent = entry.title + " / " + entry.rating + " / " + entry.status;

            if (entry.type === "Movie") {
                movieColumn.appendChild(listItem);
            } else if (entry.type === "Book") {
                bookColumn.appendChild(listItem);
            } else {
                seriesColumn.appendChild(listItem);
            }

            listItem.addEventListener("click", function () {
                previewMedia(entry);
            });
        });
    }
}

//The function used to call the slide show. It first begins by revoking any old urls, and reseting the html. Then, a .getAll() call is done to the database to get all entries (readonly). 
//A .forEach() is called which builds an image for each entry. Each image file is stored as a blob in the database, so the blob must be 'converted' to a url so that it can be used in an 
//<img> element as the src. Afterwards, the .dataset property is used to attach the title to the image. This is required to do for the slide show images to be clickable, since a database
//.get() request is needed so that preview(media) can be called. Afterwards each image is given a shared class for css ruling and the appended to the slide show container. 
//The last step in this function is to duplicate the innerHTML so that the infinite slideshow behaviour is achieved, make a custom animationduration for the slide show which scales 
//of the amount of entries and then call the allowSlideImagesClick() which creates eventListeners for each image object. 
function slideShow() {
    const slideContainer = document.getElementById("slideContainer");
    slideContainer.querySelectorAll("img").forEach(image => URL.revokeObjectURL(image.src));
    slideContainer.innerHTML = "";

    const transaction = database.transaction("List", "readonly");
    const list = transaction.objectStore("List");
    const request = list.getAll();

    request.onsuccess = function (event) {
        const mediaList = event.target.result;
        mediaList.forEach(entry => {
            const imageUrl = URL.createObjectURL(entry.image);
            const imageContainer = document.createElement("img");
            imageContainer.src = imageUrl;
            imageContainer.dataset.title = entry.title;
            imageContainer.classList.add("imageSlide");
            slideContainer.appendChild(imageContainer);


        });

        slideContainer.innerHTML += slideContainer.innerHTML;
        slideContainer.style.animationDuration = mediaList.length * 3 + "s";
        allowSlideImagesClick(slideContainer);
    }

}

//The function used by slideShow() which allows images to call previewMedia(media) to display different entries on the SPA. it adds eventListeners to the slide show container 
//which consists of <img> elements. Each eventListener, on click, will make a database request to read for an entry which matches the images dataset title property. On success, the function
//previewMedia(media) is called to display said entry
function allowSlideImagesClick(container) {
    container.querySelectorAll("img").forEach(image => image.addEventListener("click", function () {
        const transaction = database.transaction("List", "readonly");
        const list = transaction.objectStore("List");
        const request = list.get(image.dataset.title);

        request.onsuccess = function (event) {
            previewMedia(event.target.result);
        }
    }));
}

//The function used to load the franchise option list in the form. it does a .getAll() request to the database, erases the <select> elements html then iterates over the list received by 
//the db requests using the .forEach(). For each element, using the querySelector and if-statement, I check if the option exists in the <select> element. If it does not exist, then 
//a new <option> element is created with the current entry's franchise-title and then appended to the <select> element
function loadFranchiseOptions() {
    const transaction = database.transaction("List", "readonly");
    const list = transaction.objectStore("List");
    const request = list.getAll();
    
    const selectOption = document.getElementById("franchiseList");
    selectOption.innerHTML = "";

    request.onsuccess = function (event) {
        const mediaList = event.target.result;
        mediaList.forEach(entry => {
            const option = selectOption.querySelector("[value=" + "'" + entry.franchise + "'" + "]");
            if (!option) {
                const newOption = document.createElement("option");
                newOption.value = entry.franchise;
                newOption.textContent = entry.franchise;
                selectOption.appendChild(newOption);
            }
        })
    }
}

//These two variables and the eventListener are responsible for keeping track of the franchise-input (<input>) and the franchise optionlist (<select> element). If the input field is not empty, 
//meaning  something has been written, the franchise list is disabled. If the input field is empty, the franchise list is not disabled and an option can be chosen.
const franchiseUserInput = document.getElementById("franchise");
const franchiseSelectOption = document.getElementById("franchiseList");

franchiseUserInput.addEventListener("input", function () {
    if (franchiseUserInput.value === "") {
        franchiseSelectOption.disabled = false;
    } else if (franchiseUserInput.value !== "") {
        franchiseSelectOption.disabled = true;
    }
});


//The function used to find franchises for a media which is being previewed in the preview window. It does a .getAll() request to the database, which on success will iterate through the 
//media list and as long as the media which is being previewed in the preview window and the media-entry which is being iterated over have the same franchise but different title, 
//a new img object will be created. This image object has it's src set to the media-entry's, is assigned a dataset title property, has the class franchiseImage added to it, 
//before finally calling the allowPreviewImageClick(image) function which creates clickability and lastly being appended to the preview window (specifcally to a place only for franchise images)
//the allowPreviewImageClick(image) makes eventListeners for images which  make database requests using the dataset.title property and then call for previewMedia(media) so that the 
//franchise is displayed on the preview window. In the beginning of the request.onsuccess, any old franchise images are found using the .querySelectorAll, erased and have their urls revoked.
function findFranchises(media) {
    const franchisePreviews = document.getElementById("franchisePreviews");
    const transaction = database.transaction("List", "readonly");
    const list = transaction.objectStore("List");
    const request = list.getAll();

    request.onsuccess = function (event) {
        const mediaList = event.target.result;
        const franchiseImageList = document.querySelectorAll(".franchiseImage");
        franchiseImageList.forEach(franchiseImage => {
            URL.revokeObjectURL(franchiseImage.src);
            franchiseImage.remove();
        });
        mediaList.forEach(entry => {
            if (media.franchise === entry.franchise && entry.title !== media.title) {
                const franchiseImage = document.createElement("img");
                franchiseImage.src = URL.createObjectURL(entry.image);
                franchiseImage.dataset.title = entry.title;
                franchiseImage.classList.add("franchiseImage");
                allowPreviewImageClick(franchiseImage);
                franchisePreviews.appendChild(franchiseImage);

            }
        });
    }
}

//Function which allocates an eventListener to an image. It's called by the findFranchises(media) function. Adds an eventListener which on click will make a database request using the
//dataset.title property and then call the previewMedia(media) on successful database requests to display the franchise.
function allowPreviewImageClick(image) {
    image.addEventListener("click", function () {
        const transaction = database.transaction("List", "readonly");
        const list = transaction.objectStore("List");
        const request = list.get(image.dataset.title);

        request.onsuccess = function (event) {
            previewMedia(event.target.result);
        }
    });
}

//History logic, done through history API. Consists of primarily four parts, two eventListeners and two functions. Additionally one variable is used and history.replaceState() is 
//called to set "home" as the first state upon loading the website
let titleForHistoryState;

//Prevents the <a> element in <nav> which is responsible for redirecting the site to the homepage. Instead switchView("home", true) is called which reassigns the class 'hide' to 
//different HTML element to mimic the default homepage behaviour. The "home" parameter tells the function which view to display and the 'true' is used to tell the function that a 
//new state should be pushed 
document.querySelector("a[href='#Home.html']").addEventListener("click", function (event) {
    event.preventDefault();
    switchView("home", true);
});

//Prevents the button inside the <nav> default behaviour and instead calls emptyForm() to reset all the form values to default (nothing) and then calls switchView("form", true).
//"Form" tells the function to only display the form element and nothing more, and true tells the browser to push a new state. 
document.getElementById("openForm").addEventListener("click", function (event) {
    event.preventDefault();
    emptyForm();
    switchView("form", true);
});

//the core part of the history logic. It hides away all four html elements (form, preview window, slide show, media list), and depending on the view value ("home", "form" "preview")
//removes the 'hide' class to display only the wanted elements. A switch-case statement is used to match what should be hidden and shown. Each case pushes a new state as well
//to the history API as long as shouldPush is true. case "preview" is a bit different because it pushes 2 things at a time, the view value and the titleForHistoryState which is the 
//title of the latest previewed element. This is done because on popstates, for previews, I need to make a database request to get the media to then be used in the previewMedia(media)
//parameter so that it can be displayed, otherwise the preview window is broken.
function switchView(view, shouldPush) {
    document.getElementById("formView").classList.add("hide");
    document.getElementById("mediaList").classList.add("hide");
    document.getElementById("slideShowObject").classList.add("hide");
    document.getElementById("previewView").classList.add("hide");

    switch (view) {
        case "home":
            document.getElementById("mediaList").classList.remove("hide");
            document.getElementById("slideShowObject").classList.remove("hide");
            if (shouldPush) {
                history.pushState({ view }, "");
            }
            break;
        case "form":
            document.getElementById("formView").classList.remove("hide");
            if (shouldPush) {
                history.pushState({ view }, "");
            }
            break;
        case "preview":
            document.getElementById("formView").classList.remove("hide");
            document.getElementById("previewView").classList.remove("hide");
            if (shouldPush) {
                history.pushState({ view, lastTitle: titleForHistoryState }, "");
            }
            break;
    }
}

//An event listener attached to the window for when the forward/backward button is pressed in the site (including mouse buttons). If the state view which I'm trying to transition is a 
//preview, I make a database request to read using the lastTitle value in the {view, lastTitle} which is passed by the history API. on success, I call previewMedia(media) function to
//show the request result (media). Otherwise, if the state view is not a preview, I simply call switchView() and pass false as a boolean to not push a new state.
window.addEventListener("popstate", function (event) {
    if (event.state.view === "preview") {
        const transaction = database.transaction("List", "readonly");
        const list = transaction.objectStore("List");
        const request = list.get(event.state.lastTitle);
        request.onsuccess = function (e) {
            previewMedia(e.target.result, false);
        }
    } else { switchView(event.state.view, false) }

});

history.replaceState({ view: "home" }, true);



//Function used to populate the form when it is being displayed side by side with the preview window. It contains all the currently displayed medias information. It sets each element inside 
//the form using the .value property. Two things which require special attention is the third and forth line, which are used to reset the franchise user input value and the franchise option
//list to be not disabled. That is due to a bug where the value user input carries over between previews and the franchise list is greyed out. The second part which requires notice is the
//imageFile. It is set to load the current displayed medias photo inside the drag and drop area. This is required because otherwise the addEntry() will use the default value null (the value
//is reset from emptyForm() each time the form shows). 
function editMedia(media) {
    document.getElementById("type").value = media.type;
    document.getElementById("title").value = media.title;
    document.getElementById("franchise").value = "";
    document.getElementById("franchiseList").disabled = false;

    if (document.querySelector("#franchiseList [value=" + "'" + media.franchise + "'" + "]")) {
        document.getElementById("franchiseList").value = media.franchise;
    } else {
        document.getElementById("franchise").value = media.franchise;
        document.getElementById("franchiseList").disabled = true;
    }
    document.getElementById("dateViewed").value = media.dateViewed;
    document.getElementById("description").value = media.description;
    document.getElementById("status").value = media.status;
    document.getElementById("rating").value = media.rating;
    const image = document.getElementById("mediaPhoto");
    URL.revokeObjectURL(image.src);
    image.src = URL.createObjectURL(media.image);
    image.classList.remove("hide");
    imageFile = media.image;
    document.getElementById("dragArea").style.backgroundColor = "rgba(0, 0, 0, 0)"
}

//Function used to compare the information inside the form and the preview window. This is used to check, that when the submit button is pressed, if the information differs, the form data
//should be saved instead and the old entry (the one in the preview window) should be deleted. This is done to mimic 'editing'. First of all, this function checks if the preview window is 
//showing. if it is, I then check which franchise information I should use. No franchise input means to use the franchise list, whilst a non-empty user input means to use that instead. 
//Afterwards, in two arrays, the information from the form and the preview window are saved respectively. Lastly, I use the Arrays in-built function
//.every(), to compare the two arrays and return the opposite. Meaning if everything matches I return false, and if anything is wrong I return true. Default return is false.
function compareFormAndPreview() {
    if (!document.getElementById("previewView").classList.contains("hide")) {
        let franchise = null;
        if (document.getElementById("franchiseList").disabled) {
            franchise = document.getElementById("franchise").value;
        } else {
            franchise = document.getElementById("franchiseList").value;
        }
        const formData = [document.getElementById("type").value, document.getElementById("title").value, franchise, document.getElementById("dateViewed").value,
        document.getElementById("description").value, document.getElementById("status").value, document.getElementById("rating").value, document.getElementById("mediaPhoto").src];
        const previewData = [document.getElementById("previewType").textContent, document.getElementById("previewTitle").textContent, document.getElementById("previewFranchise").textContent,
        document.getElementById("previewDate").textContent, document.getElementById("previewDescription").textContent, document.getElementById("previewStatus").textContent,
        document.getElementById("previewRating").textContent, document.getElementById("previewPicture").src];

        return !formData.every((element, index) => element === previewData[index]);
    }
    return false;
}

//Function to empty the form. Sets most values to "". Also adds the class hide to the <img> element to get rid of the browser 'missing' photo icon which shows. Besides that the imageFile
//is set to null and the background colour of the drag area is set to the same one as the CSS. 
function emptyForm() {
    document.getElementById("type").value = "";
    document.getElementById("title").value = "";
    document.getElementById("franchise").value = "";
    document.getElementById("franchiseList").value = "";
    document.getElementById("dateViewed").value = "";
    document.getElementById("description").value = "";
    document.getElementById("status").value = "";
    document.getElementById("rating").value = "";
    document.getElementById("mediaPhoto").classList.add("hide");
    URL.revokeObjectURL(document.getElementById("mediaPhoto").src);
    document.getElementById("dragArea").style.backgroundColor = "rgba(255, 0, 0, 0.326)";
    document.getElementById("franchiseList").disabled = false;
    imageFile = null;
}

//Function used to check that the form fields are not empty. All checks are if-statements, with most being simply empty string checks, whilst Imagefile checks for null, and franchise 
//does an additional check to know which field was used (<input> or <select>).
function checkForInputs() {
    const type = document.getElementById("type").value;
    if (type === "") {
        alert("no type");
        return false;
    }
    const title = document.getElementById("title").value;
    if (title === "") {
        alert("no title");
        return false;
    }
    let franchise;
    if (document.getElementById("franchiseList").disabled) {
        franchise = document.getElementById("franchise").value;
    } else {
        franchise = document.getElementById("franchiseList").value;
    }
    if (franchise === "") {
        alert("no franchise");
        return false;
    }
    const date = document.getElementById("dateViewed").value;
    if (date === "") {
        alert("no date");
        return false;
    }
    const description = document.getElementById("description").value;
    if (description === "") {
        alert("no description");
        return false;
    }
    const status = document.getElementById("status").value;
    if (status === "") {
        alert("no status");
        return false;
    }
    const rating = document.getElementById("rating").value;
    if (rating === "") {
        alert("no rating");
        return false;
    }
    if (imageFile === null) {
        alert("no image");
        return false;
    }
    return true;
}
