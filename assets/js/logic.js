
function resetStoreFilters()
{
    sessionStorage.setItem("filterBooks", "");

    getById("genre_select").value = "all_genres";
    getById("publisher_select").value = "all_publishers";

    document.querySelectorAll('input[name="categories_radio"]')
        .forEach(radio => radio.checked = false);

    let priceInputs = document.querySelectorAll("#price_filter input");

    priceInputs[0].value = "";
    priceInputs[1].value = "";

    currentPage = 1;
}

function showCartToast(comicId, quanity)
{
	let toastElement = getById("cart_toast");
	let toast = bootstrap.Toast.getOrCreateInstance(toastElement, 
				{
					autohide: true,
					delay: 5000
				});

	toast.show();
}

function doCartButtonLogic()
{
	let cartBadge = getById("cart_badge");
	
	if(!isLocalStorageClear())
	{
		cartBadge.innerHTML = getStorageQuanity();
		cartBadge.classList.remove("visually-hidden");		
	}
	else
	{
		cartBadge.classList.add("visually-hidden");
	}
	
}

document.addEventListener("click", function(e)
{
	let button = e.target.closest(".add_to_cart_button");

	if(button)
	{
		let id = Number(button.dataset.comicId);
		let quanity = Number(button.dataset.quanity);
		
		addToCart(id, quanity);	
	}
});

function changeCart(comicId, quanity)
{
	let cartItem = 
	{
		"comicId": comicId,
		"quanity": Number(quanity)
	};

	let oldCartItem = JSON.parse(localStorage.getItem(comicId));		
	let setQuanity = quanity - oldCartItem.quanity;
		
	localStorage.setItem(comicId, JSON.stringify(cartItem));
	localStorage.setItem("totalQuanity", Number(getStorageQuanity()) + setQuanity);

	doCartButtonLogic();
}

function deleteCartItem(comicId)
{
	let oldCartItem = JSON.parse(localStorage.getItem(comicId));
	
	localStorage.setItem("totalQuanity", Number(getStorageQuanity()) - oldCartItem.quanity);	

	localStorage.removeItem(comicId);
	doCartButtonLogic();
}

function addToCart(comicId, quanity)
{
	if(quanity == -1)
	{
		quanity = Number(getById("d_quanity").value);		
	}

	quanity = Number(quanity);

	if(doesCartItemExist(comicId))
	{
		let cartItem = JSON.parse(localStorage.getItem(comicId));
		cartItem.quanity = Number(cartItem.quanity) + quanity;
		localStorage.setItem(comicId, JSON.stringify(cartItem));
	}	
	else
	{
		let cartItem = 
		{
			"comicId": comicId,
			"quanity": quanity
		};

		localStorage.setItem(comicId, JSON.stringify(cartItem));
	}

	localStorage.setItem("totalQuanity", Number(getStorageQuanity()) + quanity);

	doCartButtonLogic();	
	showCartToast(comicId, quanity);
}

document.addEventListener("click", function(e)
{
	if(!search.contains(e.target) && !results.contains(e.target))
	{
		results.style.display = "none";
	}
});

function getSearchResults(text, data)
{
	value = text.toLowerCase();
	dataR = data[3];

	return dataR.filter(comic => comic.title.toLowerCase().includes(value));
}

function doSearchLogic(data)
{
	search = getById("search");
	results = getById("search-results");

	search.addEventListener("input", function()
	{
		if(this.value.length > 0)
		{
			searchResults = getSearchResults(this.value, data);
			resultsCut = searchResults.slice(0, 5);

			resultsDiv = `<div id="results_div">`;

			if(!resultsCut.length)
			{
				resultsDiv += "<div class='search_result2'><p class='sr_author'>No items match these criteria.</p></div>";
				results.style.display = "block";
				results.innerHTML = resultsDiv;
				return;
			}
			else
			{
				for(let i = 0; i < resultsCut.length; i++)
				{
					let authorName = data[4].find(a => a.id == resultsCut[i].author_ids[0]).name;		
					let comic = resultsCut[i];			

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
							priceHolder = `<span style="height: 39px;" class="input-group-text detail_price_holder">${comic.price.toFixed(2)}&euro;</span>`;
					}
		
					resultsDiv += `<a href="?view=details&book_id=${comic.id}" class="d-block text-decoration-none text-dark">
									<div class="search_result d-flex">
							   		<div class="sr_left">
										<img src="${resultsCut[i].cover_url}">
									</div>
									<div class="sr_rightl">
										<h6 class="sr_title">${resultsCut[i].title}</h6>
										<p class="text-muted sr_author">${authorName}</p>
										<div class="input-group r_price  d-flex">
											${priceHolder}
										</div>
									</div>
							   </div></a>`;
				}
			}

			resultsDiv += `</div>`;

			results.style.display = "block";
			results.innerHTML = resultsDiv;
		}
		else
		{
			results.style.display = "none";	
		}
	});
}

function doStoreLogic()
{
	let radios = document.querySelectorAll('input[name="categories_radio"]');
	let resetText = getById("reset_radio_categories");

	radios.forEach(radio =>
	{
		radio.addEventListener("change", function()
		{
			resetText.classList.remove("d-none");
		});
	});

	resetText.addEventListener("click", function()
	{
		radios.forEach(radio => radio.checked = false);
		resetText.classList.add("d-none");
	});

	$("#reset_sort_button").on("click", function()
	{
		sessionStorage.removeItem("sortBooks");
		renderStoreBooks(dataRem);
	});

	$("#reset_filter_button").on("click", function ()
	{
		resetStoreFilters();
		sessionStorage.setItem("fitlerBooks", "");
		renderStoreBooks(dataRem);
	});
}

function addContactFormListener()
{
	let contactForm = getById("contact_form");

	contactForm.addEventListener("submit", function(e)
	{
		e.preventDefault();

		if(!this.checkValidity())
		{
			e.stopPropagation();
		}
		else
		{
			renderMessageSuccessContact();
		}
		
		this.classList.add("was-validated");
	});
}

function addCartFormListener()
{
	let cartForm = getById("cart_form");

	cartForm.addEventListener("submit", function(e)
	{
		e.preventDefault();

		if(!this.checkValidity())
		{
			e.stopPropagation();
		}
		else
		{
			clearCart();
			doCartButtonLogic();
			renderCartFormFiled();
		}

		this.classList.add("was-validated");
	});
}

let jsonFiles = ["genres.json", "publishers.json", "categories.json", "comics.json", "authors.json"];

document.addEventListener("change", function(e)
{
	if(e.target.classList.contains("cart_change_quanity"))
	{
		changeCart(e.target.dataset.comicId, e.target.value);
		getJsonCallbackMore(jsonFiles, renderCart);
	}
});

document.addEventListener("click", function(e)
{
	let button = e.target.closest(".delete_item_from_cart_button");
			
	if(button)
	{
		deleteCartItem(button.dataset.comicId);
		getJsonCallbackMore(jsonFiles, renderCart);
	}
});

document.addEventListener("click", function(e)
{
	if(e.target.classList.contains("clear_cart_button"))
	{
		clearCart();
		doCartButtonLogic();
		getJsonCallbackMore(jsonFiles, renderCart);
	}
});
