const searchButton = document.querySelector(".search-button");
      const inputKeyword = document.querySelector(".input-keyword");

      // Add enter key support
      inputKeyword.addEventListener("keypress", function(e) {
        if (e.key === "Enter") {
          searchButton.click();
        }
      });

      searchButton.addEventListener("click", async function () {
        try {
          const keyword = inputKeyword.value.trim();
          if (!keyword) {
            showError("Please enter a movie title to search!");
            return;
          }
          
          showLoading();
          const movies = await getMovies(keyword);
          updateUI(movies);
        } catch (error) {
          console.log(error);
          showError(error.message);
        }
      });

      document.addEventListener("click", async function (e) {
        if (e.target.classList.contains("modal-detail-button")) {
          const imdbid = e.target.dataset.imdbid;
          try {
            const movieDetail = await getMovieDetail(imdbid);
            updateUIDetail(movieDetail);
          } catch (error) {
            console.log(error);
            showError("Failed to load movie details");
          }
        }
      });

      function getMovies(keyword) {
        return fetch(`https://www.omdbapi.com/?apikey=dbe1f4dc&s=${encodeURIComponent(keyword)}`)
          .then((response) => {
            if (!response.ok) {
              throw new Error(response.statusText);
            }
            return response.json();
          })
          .then((response) => {
            if (response.Response === "false") {
              throw new Error(response.Error);
            }
            return response.Search;
          });
      }

      function getMovieDetail(imdbid) {
        return fetch(`https://www.omdbapi.com/?apikey=dbe1f4dc&i=${imdbid}`)
          .then((response) => response.json())
          .then((m) => m);
      }

      function showLoading() {
        const moviesContainer = document.querySelector(".movie-container");
        moviesContainer.innerHTML = `
          <div class="col-12 loading">
            <div class="spinner"></div>
            <p style="color: rgba(255, 255, 255, 0.9); font-size: 1.1rem;">Searching for movies...</p>
          </div>`;
      }

      function showError(message) {
        const moviesContainer = document.querySelector(".movie-container");
        moviesContainer.innerHTML = `
          <div class="col-12">
            <div class="error-message">
              <i class="fas fa-exclamation-triangle me-2"></i>${message}
            </div>
          </div>`;
      }

      function updateUI(movies) {
        if (!movies || movies.length === 0) {
          const moviesContainer = document.querySelector(".movie-container");
          moviesContainer.innerHTML = `
            <div class="col-12 no-results">
              <i class="fas fa-search"></i>
              <h3>No movies found</h3>
              <p>Try searching with different keywords</p>
            </div>`;
          return;
        }

        let cards = "";
        movies.forEach((m) => (cards += showCard(m)));
        const moviesContainer = document.querySelector(".movie-container");
        moviesContainer.innerHTML = cards;
      }

      function updateUIDetail(m) {
        const moviesDetail = showMovieDetail(m);
        const modalBody = document.querySelector(".modal-body");
        modalBody.innerHTML = moviesDetail;
      }

      function showCard(m) {
        const posterUrl = m.Poster !== "N/A" ? m.Poster : "https://via.placeholder.com/400x600/667eea/ffffff?text=No+Image";
        
        return `
          <div class="col-lg-4 col-md-6 my-3">
            <div class="card movie-card">
              <img src="${posterUrl}" class="card-img-top" alt="${m.Title}" />
              <div class="card-body">
                <h5 class="card-title">${m.Title}</h5>
                <h6 class="card-subtitle">${m.Year} • ${m.Type.toUpperCase()}</h6>
                <a href="#" class="detail-btn modal-detail-button" data-bs-toggle="modal" data-bs-target="#movieDetailModal" data-imdbid="${m.imdbID}">
                  <i class="fas fa-info-circle me-2"></i>View Details
                </a>
              </div>
            </div>
          </div>`;
      }

      function showMovieDetail(m) {
        const posterUrl = m.Poster !== "N/A" ? m.Poster : "https://via.placeholder.com/300x450/667eea/ffffff?text=No+Image";
        
        return `
          <div class="container-fluid">
            <div class="row">
              <div class="col-md-4">
                <img src="${posterUrl}" class="movie-detail-img" alt="${m.Title}" />
              </div>
              <div class="col-md-8">
                <ul class="list-group">
                  <li class="list-group-item">
                    <i class="fas fa-film me-2"></i>${m.Title} (${m.Year})
                  </li>
                  <li class="list-group-item">
                    <i class="fas fa-star me-2"></i><strong>IMDb Rating:</strong> ${m.imdbRating}/10
                  </li>
                  <li class="list-group-item">
                    <i class="fas fa-clock me-2"></i><strong>Runtime:</strong> ${m.Runtime}
                  </li>
                  <li class="list-group-item">
                    <i class="fas fa-tags me-2"></i><strong>Genre:</strong> ${m.Genre}
                  </li>
                  <li class="list-group-item">
                    <i class="fas fa-user-tie me-2"></i><strong>Director:</strong> ${m.Director}
                  </li>
                  <li class="list-group-item">
                    <i class="fas fa-users me-2"></i><strong>Cast:</strong> ${m.Actors}
                  </li>
                  <li class="list-group-item">
                    <i class="fas fa-pen me-2"></i><strong>Writer:</strong> ${m.Writer}
                  </li>
                  <li class="list-group-item">
                    <i class="fas fa-align-left me-2"></i><strong>Plot:</strong><br>${m.Plot}
                  </li>
                </ul>
              </div>
            </div>
          </div>`;
      }
