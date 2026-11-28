
ajaxCallBack("assets/data/nav.json", "json", "get", function(data)
{
	renderNav(data);
});

function renderNav(data)
{
	let navDiv = getById("nav_div");

	let write = ``;

	for(let i = 0; i < data.length; i++)
	{
		write += `<li class="nav-item"><a class="nav-link" href="?view=`+data[i].href+`">`+data[i].name+`</a>`;
	}

	navDiv.innerHTML = write;
}

function renderMessageSuccessContact()
{
	let cMessage = getById("cmessage");
	cMessage.innerHTML = `<div style="text-align: center;" class="alert alert-success">Your message has been sent.</div>`;	
}

function renderHomeTop(data)
{
	let loadInto = getById("load_into_caro");
	let load = "";
	let comicData = [...data[3]];
	let newestComics = comicData.sort((a, b) => Number(b.publish_date.year) - Number(a.publish_date.year)).slice(0, 3);

	for(let i = 0; i < 3; i++)
	{
		let comic = newestComics[i];
		let authorName = data[4].find(a => a.id == comic.author_ids[0]).name;		
		let priceHolder = "";

		if(comic.discount_percent != 0)
		{
			let price = calculatePrice(comic.discount_percent, comic.price);
			priceHolder = `<span style="margin-right: 10px;" class="input-group-text detail_discount_holder">-${comic.discount_percent}%</span>
								<span class="input-group-text detail_price_holder">${price.toFixed(2)}&euro; 
						   		<span class="comic_original_price">${comic.price.toFixed(2)}&euro;</span>
							</span>`;	
		}
		else
		{
			priceHolder = `<span style="height: 47px;" class="input-group-text 
							detail_price_holder">${comic.price.toFixed(2)}&euro;</span>`;
		}

		load += `<div class="carousel-item ${i == 0 ? "active" : ""}">
					<div class="car_content"> 
						<div class="car_left">
							<h4 class="desc">${comic.title}</h4>
							<p class="author_name">${authorName}</p>
							<p class="desc text-ellipsis">${comic.description}</p>
							<div class="d-flex">${priceHolder}</div>
						 </div>
	
						 <div class="car_right">
							<a href="?view=details&book_id=${comic.id}"><img src="${comic.cover_url}"></a>
						 </div>
					 </div>
				</div>`;	
	}

	loadInto.innerHTML = load;
}

function renderOneComic(comic, genres, authors)
{
	let fullTitle = comic.title;
	let bookTitleParts = comic.title.includes(":") ? comic.title.split(":") : comic.title;
	let subtitle = "";		
	let genre = genres.find(g => g.id == comic.genre_ids[0])?.name;
	let author = authors.find(a => a.id == comic.author_ids[0])?.name;

	if(fullTitle.includes(":"))
	{
		fullTitle = bookTitleParts[0];
		subtitle = bookTitleParts[1];
	}

	let newPrice = 0;
	let pricePart = "";
	let price = comic.price;
	price = price.toFixed(2);	

	if(comic.discount_percent != 0)
	{
		newPrice = price * (1 - comic.discount_percent / 100);
		newPrice = newPrice.toFixed(2);
			
		pricePart += `<p class="border_right">-${comic.discount_percent}%</p>
						  <div class="original_price">
							<p>${newPrice}&euro;</p>
						  	<span>${price}&euro;</span>
						  </div>`;
	}
	else
	{
		newPrice = comic.price;
		newPrice = newPrice.toFixed(2);
		pricePart += `<p>${price}&euro;</p>`;
	}

	return `
						<div class="col-2">
							<div class="book_card card h-100">
								<img loading="lazy" src="${comic.cover_url}" class="card-img-top">
								<div class="card-body">
									<h6 class="card-text book_title">${fullTitle}</h6>
									<p class="book_subtitle">${subtitle}</p>										
									<p class="book_genre">Genre: ${genre}</p>
									<p class="book_author">Author: ${author}</p>
								</div>
								<div class="price_holder d-flex">
									${pricePart}
								</div>
								<div class="card_overlay">
									<div class="price_holder price_holder_hover d-flex">
										${pricePart}
									</div>
									<div class="book_button_holder">
										<a class="btn btn-secondary" href="?view=details&book_id=${comic.id}">View Book</a>
									</div>
									<div class="book_button_holder">
										<button data-comic-id="${comic.id}" data-quanity="1" class="btn btn-secondary add_to_cart_button">
											<i class="bi bi-cart"></i> Add to cart
										</button>
									</div>
								</div>
							</div>
						</div>`;
}

function renderHomeMiddle(data)
{
	let comicsSale = getById("comics_sale");
	let newByImage = getById("new_by_image");
	let marvelDiv = getById("marvel_div");
	let comicsData = [...data[3]];
	let comicsOnSale = comicsData.filter((comic) => comic.discount_percent > 0).slice(0, 5);
	let comicsByImage = comicsData.filter((comic) => comic.publisher_id == 1).sort((a, b) => b.publish_date.year - a.publish_date.yaer).slice(0, 5);
	let comicsByMarvel = comicsData.filter((comic) => comic.publisher_id == 12).slice(0, 5);
	let authors = data[4];
	let genres = data[0];
	let load = "";	

	for(let i = 0; i < comicsOnSale.length; i++)
	{
		load += renderOneComic(comicsOnSale[i], genres, authors);
	}
	comicsSale.innerHTML = load;

	load = "";
	for(let i = 0; i < comicsByImage.length; i++)
	{
		load += renderOneComic(comicsByImage[i], genres, authors);
	}
	newByImage.innerHTML = load;

	load = "";
	for(let i = 0; i < comicsByMarvel.length; i++)
	{
		load += renderOneComic(comicsByMarvel[i], genres, authors);
	}
	marvelDiv.innerHTML = load;
}

function renderHome(data)
{
	renderHomeTop(data);
	renderHomeMiddle(data);
}

function renderStoreFilter(data)
{
	let genres = data[0];	
	let publishers = data[1];
	let categories = data[2];

	genres.sort((a, b) => a.name.toLowerCase().localeCompare(b.name.toLowerCase()));
	publishers.sort((a, b) => a.name.toLowerCase().localeCompare(b.name.toLowerCase()));
	
	let genreSelect = getById("genre_select");
	let publisherSelect = getById("publisher_select");
	let categoryChecks = getById("category_checks");

	for(let i = 0; i < genres.length; i++)
	{
		genreSelect.innerHTML += `<option value="`+genres[i].id+`">`+genres[i].name+`</option>`;
	}
	
	for(let i = 0; i < publishers.length; i++)
	{
		publisherSelect.innerHTML += `<option value="`+publishers[i].id+`">`+publishers[i].name+`</option>`;
	}
	
	for(let i = 0; i < categories.length; i++)
	{
		categoryChecks.innerHTML += `<div class="form-check"><input class="form-check-input" type="radio" name="categories_radio" 
										value="" id="`+categories[i].id+`">
									 <label class="form-check-label" for="`+categories[i].id+`">`+categories[i].name+`</label></div>`;
	}
}

let currentPage = 1;

function renderPagination(length)
{
	let itemsPerPage = parseInt(sessionStorage.getItem("itemsPerPage"), 10) || 20;

	let storePagination = getById("store_pagination");
	storePagination.innerHTML = "";

	let last = 	Math.ceil(length / itemsPerPage);

	sessionStorage.setItem("lastPage", last);

	let prev = `<li class="page-item"><a class="page-link" href="?view=store">First</a></li>
				<li class="page-item"><a class="page-link" href="?view=store&page=`+(currentPage - 1)+`">Previous</a></li>`;
	let next = `<li class="page-item"><a class="page-link" href="?view=store&page=`+(currentPage + 1)+`">Next</a></li>
				<li class="page-item"><a class="page-link" href="?view=store&page=`+last+`">Last</a></li>`;

	let start = -1;
	let end = 2;

	if(currentPage == 1)
	{
		start = 0;
		end = 3;
		prev = "";	
	}	

	if(currentPage == last)
	{
		end = 1;
		next = "";
	}	

	storePagination.innerHTML += prev;	
	
	for(let i = start; i < end; i++)
	{
		let crr = currentPage + i;

		if(crr == currentPage)
		{
			storePagination.innerHTML += 
			`<li class="page-item active"><a class="page-link" href="?view=store&page=`+crr+`">`+crr+`</a></li>`;
		}
		else
			storePagination.innerHTML += 
			`<li class="page-item"><a class="page-link" href="?view=store&page=`+crr+`">`+crr+`</a></li>`;
	}

	storePagination.innerHTML += next;
}

function renderStoreBooks(data)
{
	comics = [...originalComics];
	let authors = data[4];
	let genres = data[0];
	currentPage = getCurrentStorePage();
	let itemsPerPage = parseInt(sessionStorage.getItem("itemsPerPage"));

	let start = (currentPage - 1) * itemsPerPage;
	let end = start + itemsPerPage;

	let sortBooks = sessionStorage.getItem("sortBooks");
	let filterBooks = sessionStorage.getItem("filterBooks");

	if(filterBooks)
	{
		comics = applyStoreFilters(comics, filterBooks);
	}

	if(sortBooks != "")
	{
		applyStoreSort(comics, sortBooks);
	}

	let books = comics.slice(start, end);

	let booksHolder = getById("books_holder");
	booksHolder.innerHTML = "";

	if(books.length <= 0)
	{
		booksHolder.innerHTML = `<div style="width: 356px;" class="w-fit mx-auto d-inline-block alert alert-info">There are no books that match these criteria.</div>`;
		return;
	}

	for(let i = 0; i < books.length; i++)
	{
		booksHolder.innerHTML += renderOneComic(books[i], genres, authors);
	}

	let storePagination = getById("store_pagination");
	storePagination.innerHTML = "";

	if(itemsPerPage < comics.length)
	{
		renderPagination(comics.length);
	}
}

let originalComics = [];

function renderStore(data)
{
	originalComics = [...data[3]];

	renderStoreFilter(data);
	renderStoreBooks(data);
	doStoreLogic();

	dataRem = data;
	
	$("#books_sort").on("click", ".dropdown-item", function()
	{
		let value = $(this).text();
		sessionStorage.setItem("sortBooks", value);

		renderStoreBooks(dataRem);
	});

	$("#apply_filter_button").on("click", function()
	{
		let genre = parseInt(getById("genre_select").value);
		let publisher = parseInt(getById("publisher_select").value);
		let category = document.querySelector('input[name="categories_radio"]:checked')?.id;

		let priceInputs = document.querySelectorAll("#price_filter input");

		let priceMin = parseFloat(priceInputs[0].value) || 0;
		let priceMax = parseFloat(priceInputs[1].value) || Infinity;

		let filters = [genre, publisher, category, priceMin, priceMax];
		sessionStorage.setItem("filterBooks", JSON.stringify(filters));

		renderStoreBooks(dataRem);
	});

}

function renderCartFormFiled()
{
	cartHolder = getById("cart_holder");

	cartHolder.innerHTML = `<h4 class="alert alert-success" role="alert" id="cart_empty_message">Your purchase was successful.</h4>`;	
}

function renderCart(data)
{
	let comics = data[3];
	let cartHolder = getById("cart_holder");	
	let cartItems = getById("cart_items");
	let load = "";
	let totalQuanity = Number(localStorage.getItem("totalQuanity"));
	let cart = Object.values(localStorage).map(item => JSON.parse(item)).filter(item => typeof item != "number");
	let totalPrice = 0;

	if(!totalQuanity)
	{
		cartHolder.innerHTML = "<h4 class='alert alert-info' role='alert' id='cart_empty_message'>Your cart is empty.</h4>";
		return;
	}
	

	for(let i = 0; i < cart.length; i++)
	{
		let comic = comics.find(c => c.id == cart[i].comicId);		
		let authorName = getComicAuthor(comic.author_ids[0], data[4]);
		let priceDiv = getComicPriceDiv(comic);

		if(comic.discount_percent != 0)
		{
			totalPrice += Number(calculatePrice(comic.discount_percent, comic.price)) * Number(cart[i].quanity);
		}
		else
		{
			totalPrice += Number(comic.price) * Number(cart[i].quanity);
		}

		load += `<div class="search_result d-flex cart_item">
					<div class="d-flex cart_holder_two">
						<div class="sr_left cr_left">
							<img src="${comic.cover_url}">
						</div>
						<div class="sr_right1 cr_right">
							<h6 class="sr_title">${comic.title}</h6>
							<p class="text-muted sr_author">${authorName}</p>
							<div class="input-group r_price d-flex">
								${priceDiv}
							</div>
						</div>
					</div>
					<div class="cr_right_right">
						<div class="input-group d-flex">
							<span class="input-group-text">Quanity</span>
							<input style="flex: 0 0 70px;" class="form-control cart_change_quanity" data-comic-id="${comic.id}" type="number" value="${cart[i].quanity}" min="1">
							<button data-comic-id="${comic.id}" class="btn btn-secondary delete_item_from_cart_button">
								<i class="bi bi-trash"></i>
							</button>
						</div>
					</div>
				 </div>`;
	}

	load += `<div class="mt-3 d-flex total_price_div">
				<span>Total price: ${totalPrice.toFixed(2)}&euro;</span>
				<button class="btn btn-secondary clear_cart_button">Clear Cart</button>
			 </div>`;

	cartItems.innerHTML = load;		
}

function renderDetails(data)
{
	let genres = data[0];
	let publishers = data[1];
	let comics = data[3];
	let authors = data[4];

	let image_holder = getById("detail_image_holder");
	let text_holder = getById("detail_text_holder");	

	let bookId = getCurrentBookId();
	let comic = comics.find(x => x.id == bookId);

	let priceHolder = "";
	if(comic.discount_percent != 0)
	{
		let price = calculatePrice(comic.discount_percent, comic.price);
		priceHolder = `<span class="input-group-text detail_discount_holder">-${comic.discount_percent}%</span>
					   <span class="input-group-text detail_price_holder">${price.toFixed(2)}&euro; 
					   	<span class="comic_original_price">${comic.price.toFixed(2)}&euro;</span>
					   </span>`;	
	}
	else
	{
		priceHolder = `<span style="height: 46px;" class="input-group-text detail_price_holder">${comic.price.toFixed(2)}&euro;</span>`;
	}

	let authorNames = comic.author_ids.map(id => authors.find(author => author.id == id)?.name).filter(Boolean).join(", ");
	let genreNames = comic.genre_ids.map(id => genres.find(genre => genre.id == id)?.name).filter(Boolean).join(", ");
	let publisherName = publishers.find(pub => comic.publisher_id == pub.id)?.name;

	let publishDate = "";

	if(comic.publish_date.day != "") publishDate += comic.publish_date.day+" ";
	if(comic.publish_date.month != "") publishDate += comic.publish_date.month+" ";
	if(comic.publish_date.year != "") publishDate += comic.publish_date.year;

	image_holder.innerHTML = `<div style="width: 333px;" class="img_detail_holder">
								<a target="_blank" href="${comic.cover_url}">
									<img style="width: 100%; objet-fit: cover; height: 525px; border-top-left-radius: 6px;" 
										class="img-fluid" src="${comic.cover_url}" id="detail_cover">
								</a>
							  </div>`;

	text_holder.innerHTML = `
								<h2 class="card-title detail_title">${comic.title}</h2>
								<p class="text-muted authors">${authorNames}</p>
								<p class="card-text detail_description">${comic.description}</p>
								<p class="mb-3">Genre: ${genreNames}</p>
									<div class="input-group d-flex">
										${priceHolder}
									</div>
									<div class="mt-3 input-group d-flex w-50">
										<span class="input-group-text">Quanity</span>
										<input id="d_quanity" style="flex: 0 0 70px;" type="number" class="form-control" value="1" min="1">
									    <button data-comic-id="${comic.id}" data-quanity="-1" class="btn btn-secondary add_to_cart_button"><i class="bi bi-cart"></i> Add to cart</button> 	
									</div>
								<div class="mt-5 border rounded-3 overflow-auto">
									<table class="table table-striped mb-0">
										<tbody>
											<tr>
												<th class="table-secondary">Title</th>
												<td>${comic.title}</td>
											</tr>
											<tr>
												<th class="table-secondary">Author's</th>
												<td>${authorNames}</td>
											</tr>
											<tr>
												<th class="table-secondary">Publisher</th>
												<td>${publisherName}</td>
											</tr>
											<tr>
												<th class="table-secondary">Publish Date</th>
												<td>${publishDate}</td>
											</tr>							
											<tr>
												<th class="table-secondary">Genre</th>
												<td>${genreNames}</td>
											</tr>
											<tr>
												<th class="table-secondary">Format</th>
												<td>${comic.format}</td>
											</tr>
											<tr>
												<th class="table-secondary">Language</th>
												<td>${comic.language}</td>
											</tr>
											<tr>
												<th class="table-secondary">ISBN</th>
												<td>${comic.isbn}</td>
											</tr>
										</tbody>
									</table>
								</div>
							`;
}
