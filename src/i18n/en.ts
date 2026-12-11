/**
 * English dictionary — the shape source of truth. `es.ts` is typed against
 * `Dictionary` (derived below), so a missing/extra key or a mismatched
 * interpolation-function signature is a type error at build time, not a
 * runtime surprise — no separate parity test needed.
 */

interface Slide {
  readonly kicker: string;
  readonly title: string;
  readonly description: string;
}

/** Fixed-length tuple (not `readonly Slide[]`) so `es.ts` must supply exactly the same number of slides — a length mismatch is a type error. */
type Slides = readonly [Slide, Slide, Slide, Slide];

interface Feature {
  readonly title: string;
  readonly description: string;
}

/** Fixed-length tuple, same reasoning as Slides above. */
type Features = readonly [Feature, Feature, Feature, Feature];

// No `as const` here — leaf strings must widen to `string` (not literal
// types) so es.ts can hold different text while still satisfying
// `Dictionary`'s shape (keys, nesting, interpolation-function signatures).
export const en = {
  nav: {
    trailLabel: "Pages you visited",
    trailHome: "Home",
    search: "Search",
    myFilmographies: "My Filmographies",
    filmographiesShort: "Filmographies",
    watched: "Watched",
    watchlist: "Watchlist",
    suggestions: "Suggestions",
    peopleMovies: "Their movies",
    connections: "Connections",
    friends: "Friends",
    movieMap: "Movie Map",
    upcoming: "Upcoming",
    trending: "Trending",
    menu: "Menu",
    lists: "Lists",
    myLists: "My lists",
    halloween: "Halloween",
  },
  account: {
    toggleTheme: "Toggle theme",
    accountMenu: (followerCount: number) =>
      `Account menu — ${followerCount} ${followerCount === 1 ? "follower" : "followers"}`,
    myProfile: "My profile",
    myBoard: "My recommendations board",
    inviteFriend: "Invite a friend",
    importMovies: "Import movies",
    exportData: "Export data",
    exporting: "Exporting…",
    signOut: "Sign out",
    continueWithGoogle: "Continue with Google",
    exportDownloaded: "Export downloaded",
    exportFailed: "Couldn't export your data. Please try again.",
  },
  footer: {
    tmdbAttribution:
      "This product uses the TMDB API but is not endorsed or certified by TMDB.",
    privacyLink: "Privacy & Data Policy",
    tagline: "Track your filmographies, share your taste with friends.",
    exploreHeading: "Explore",
    communityHeading: "Community",
    legalHeading: "Legal",
    halloweenLink: "Halloween challenge",
    copyright: (year: number) => `© ${year} Pelicoolas`,
    deployed: (date: string) => `Deployed ${date}`,
  },
  onboarding: {
    progressLabel: "Progress",
    next: "Next",
    continue: "Continue",
    slides: [
      {
        kicker: "Pelicoolas",
        title:
          "How many of your favorite actor's movies have you actually seen?",
        description:
          "Follow the actors and directors you like, check off what you've watched, and discover what you're missing.",
      },
      {
        kicker: "Filmographies",
        title: "Follow actors and directors. Check off what you've watched.",
        description:
          "Every person you follow has their own progress — you know exactly how much is left to complete their filmography.",
      },
      {
        kicker: "Watchlist & badges",
        title: "Save what you want to see. Earn badges.",
        description:
          "Your personal watchlist, and a reward every time you complete someone's filmography.",
      },
      {
        kicker: "Start for free",
        title: "Your movie progress, always visible.",
        description:
          "No feeds, no noise. Just you, your filmographies, and what's left to watch.",
      },
    ] satisfies Slides,
  },
  locale: {
    switchLanguage: "Switch language",
  },
  common: {
    gridView: "Grid view",
    listView: "List view",
    copyLinkToShare: "Copy link to share",
    copied: "Copied",
    search: "Search",
    noImage: "No image",
    nothingHereYet: "Nothing here yet.",
    close: "Close",
  },
  dashboard: {
    heading: "My Filmographies",
    features: [
      {
        title: "Filmographies",
        description:
          "Track movie-by-movie progress for every person you follow.",
      },
      {
        title: "Watchlist",
        description: "Save what you want to see, filterable by genre.",
      },
      {
        title: "Connections",
        description: "Explore how movies and people relate to each other.",
      },
      {
        title: "Badges",
        description: "Earn and share badges as you complete filmographies.",
      },
    ] satisfies Features,
    findPerson: "Find an actor or director whose movies you want to explore.",
    yourYearInFilm: "Your Year in Film",
    almostThere: "Almost there",
    upcomingChallenge: "Catch up before the premiere",
    premiereIn: (title: string, days: number) =>
      days === 0
        ? `— ${title} is out today`
        : `— ${title} comes out in ${days} ${days === 1 ? "day" : "days"}`,
    remainingBefore: (remaining: number, watched: number, released: number) =>
      `${remaining} left to watch (${watched}/${released} seen)`,
    caughtUp:
      "You're all caught up — nothing left to watch before the premiere!",
    moviesToComplete: (remaining: number) =>
      `— ${remaining} ${remaining === 1 ? "movie" : "movies"} to complete`,
    peopleFollowing: (count: number) => `${count} people you're following`,
    sortRecent: "Recently followed",
    sortAge: "Age",
    sortWatched: "Most watched",
    sortWatchlist: "Watchlist size",
    viewAll: (count: number) => `View all ${count}`,
    trendingMovies: "Trending Movies",
    trendingTV: "Trending TV Shows",
  },
  watched: {
    heading: "Watched",
    metaDescription:
      "Every movie you've marked watched, across every actor, director, and however you found it.",
    signInPrompt: "Sign in to see everything you've marked watched.",
    emptyHeading: "Nothing marked watched yet.",
    emptyBody:
      "Mark movies watched from a filmography, search, or the watchlist — they'll all show up here.",
    searchActorsDirectors: "Search actors & directors",
    allGenres: "All genres",
    otherGenre: "Other",
    byYear: "By year",
    byPerson: "By person",
    ratingFilterAll: "All",
    ratingFilterRated: "Rated",
    ratingFilterUnrated: "Unrated",
    sortDefault: "Default order",
    sortByRating: "Highest rated",
    expandAll: "Expand all",
    collapseAll: "Collapse all",
  },
  watchlist: {
    heading: "Watchlist",
    metaDescription:
      "Movies you've bookmarked from the filmographies you follow, ready to watch next.",
    myWatchlist: "My Watchlist",
    couldntLoad:
      "We couldn't load your watchlist. Check your connection and try again.",
    retry: "Retry",
    signInPrompt: "Sign in to keep movies on your radar.",
    emptyHeading: "Your watchlist is empty.",
    emptyBody:
      "While exploring a filmography, tap the bookmark icon on a movie to add it here — or start from a followed person's page or a search result.",
    searchActorsDirectors: "Search actors & directors",
    myFilmographies: "My Filmographies",
    stats: (total: number, watched: number, toWatch: number) =>
      `${total} movies · ${watched} watched · ${toWatch} to watch`,
    pickForMe: "Pick something for me",
    pickForMeSubtitle: "Picks a random movie from your watchlist",
    filterAll: (count: number) => `All (${count})`,
    filterToWatch: (count: number) => `To watch (${count})`,
    filterWatched: (count: number) => `Watched (${count})`,
    sortBy: "Sort by",
    sortNewest: "Newest first",
    sortOldest: "Oldest first",
    sortRating: "Highest rated",
    sortAlphabetical: "A–Z",
    allGenres: "All genres",
    otherGenre: "Other",
    noMoviesMatch: "No movies match these filters.",
    markedWatched: (title: string, marked: boolean) =>
      `${marked ? "Marked" : "Unmarked"} ${title} as watched`,
    couldntUpdate: (title: string) =>
      `Couldn't update "${title}". Please try again.`,
  },
  filmography: {
    mostRecent: "Most recent",
    oldest: "Oldest",
    signInToTrack: "to track and save movies",
    markedWatched: (title: string, watched: boolean) =>
      `Marked ${title} as ${watched ? "watched" : "unwatched"}`,
    watchlistChanged: (title: string, added: boolean) =>
      `${added ? "Added" : "Removed"} ${title} ${added ? "to" : "from"} watchlist`,
    couldntUpdate: (title: string) =>
      `Couldn't update "${title}". Please try again.`,
    filterAll: "All",
    filterUnwatched: "Unwatched",
    filterWatched: "Watched",
    progressCount: (watched: number, total: number) =>
      `${watched} / ${total} movies`,
    progressPending: (remaining: number) => `${remaining} movies pending`,
    loadingProgress: "Loading watched progress…",
  },
  profile: {
    pelicoolasUser: "Pelicoolas user",
    linkCopied: "Link copied",
    followRequestSent: "Follow request sent",
    unfollowed: (name: string) => `Unfollowed ${name}`,
    doesntExist: "This user doesn't exist or hasn't signed in yet.",
    copied: "Copied",
    copyLinkToShare: "Copy link to share",
    following: "Following",
    requested: "Requested",
    requestToFollow: "Request to follow",
    favorites: "Favorites",
    watched: "Watched",
    watchlist: "Watchlist",
    theirLists: (name: string) => `${name}'s Lists`,
    privateListsLocked: (name: string) =>
      `${name}'s watched movies and watchlist are only visible to approved followers.`,
    thisUser: "this user",
    theirDefault: "Their",
    emptyFavorites: "No favorite movies yet.",
    emptyWatched: "No watched movies yet.",
    emptyWatchlist: "This watchlist is empty.",
    couldntLoad: "Couldn't load this profile.",
    couldntFollow: "Couldn't follow this user. Please try again.",
    couldntUnfollow: "Couldn't unfollow this user. Please try again.",
    retry: "Retry",
  },
  peopleMovies: {
    navLabel: "Their movies",
    heading: "Movies from the people you follow",
    metaDescription:
      "Every movie from the actors and directors you follow, filterable by genre, subcategory and decade.",
    subheading: (n: number) =>
      n === 1 ? "1 person followed" : `${n} people followed`,
    allGenres: "All genres",
    empty: "No movies match these filters",
    couldntLoad: "Couldn't load the movies. Try again in a moment.",
    noPeopleHeading: "You don't follow anyone yet",
    noPeopleBody:
      "Follow actors and directors and every movie they've made will show up here.",
    onlyUnseen: "Only unseen",
    allSeen: "You've already seen everything that matches",
    loadMore: "Load more",
    paginationLabel: "Pages",
    previousPage: "Previous page",
    nextPage: "Next page",
    goToPage: (n: number) => `Page ${n}`,
    pageN: (n: number) => `Page ${n}`,
  },
  suggestions: {
    moviesHeading: "Movies you might like",
    peopleHeading: "Actors and directors to follow",
    director: "Director",
    actor: "Actor",
    inSeeds: (n: number) => `In ${n} of your favorites`,
    ignore: "Not interested",
    ignoreFor: (title: string) => `Not interested in ${title}`,
    ignored: (title: string) => `${title} hidden from suggestions`,
    undo: "Undo",
    ignoreFailed: "Couldn't hide that movie. Try again.",
    seeAll: "See all suggestions",
    heading: "Suggestions",
    metaDescription:
      "Movies picked from your favorites, leaving out everything you've already watched or saved.",
    count: (n: number) => `${n} movies based on your favorites`,
    notEnoughHeading: "Not enough to suggest yet",
    notEnoughBody: (min: number) =>
      `Mark at least ${min} movies as watched and rate your favorites to get suggestions.`,
    couldntLoad:
      "We couldn't load your suggestions. Check your connection and try again.",
    forYou: "For you",
    allSubcategories: "All",
    subcategoriesLabel: (genre: string) => `${genre} subcategories`,
    categoriesLabel: "Categories",
    categoryCount: (n: number) => `${n} movies you haven't seen or saved`,
    loadMore: "Load more",
    categoryEmpty:
      "Nothing new here — you've seen, saved or hidden everything we found.",
    picksRail: "Picked for you",
    becauseYouWatched: (title: string) => `Because you watched ${title}`,
    moreRail: "More to explore",
    newOnStreaming: "New on Netflix and Prime Video",
    moreOfGenres: (names: string) => `More ${names}`,
    fromFollowed: "From people you follow",
    allDecades: "All years",
    decadesLabel: "Decade",
    decadeLabel: (decade: number) => `${decade}s`,
    categoryEmptyDecade: "Nothing new from this decade with these filters.",
    reasonGenres: (names: string) => `Because you like ${names}`,
    and: "and",
    scrollLeft: "Scroll left",
    scrollRight: "Scroll right",
  },
  insights: {
    heading: "Your movie profile",
    headingOther: (name: string) => `${name}'s movie profile`,
    thisUser: "This user",
    notEnough: (min: number) =>
      `Mark at least ${min} movies as watched to see your insights.`,
    averageRating: "Average rating",
    averageRatingHint: "TMDB score of what you watch",
    bestYear: "Best year in film",
    bestYearBody: (count: number, title: string) =>
      `${count} watched from that year. Top pick: ${title}`,
    busiestMonth: "Most cinephile month",
    busiestMonthBody: (count: number) => `${count} movies watched`,
    personalityLabel: "You are",
    personalityLabelOther: "Is",
    personality: {
      27: "a horror devotee",
      18: "a drama lover",
      35: "a comedy fan",
      878: "a sci-fi explorer",
      28: "an action junkie",
      10749: "a hopeless romantic",
      53: "a thriller addict",
      16: "an animation fan",
      99: "a documentary buff",
    } as Readonly<Record<number, string>>,
    personalityDefault: "an all-round cinephile",
    topPeople: "Favorite actors & directors",
    topPeopleCounts: (watched: number, saved: number) =>
      `${watched} watched · ${saved} on watchlist`,
    roleActing: "Acting",
    roleDirecting: "Directing",
    latestRecommendation: "Latest recommendation",
    share: "Share my profile",
    shareText: (name: string, count: number) =>
      `${name} has watched ${count} movies on Pelicoolas. What's your movie profile?`,
    shared: "Shared",
    copied: "Link copied",
    shareFailed: "Couldn't share. Please try again.",
  },
  identity: {
    cinematicIdentity: (name: string) => `${name}'s cinematic identity`,
    thisUser: "This user",
    watched: "watched",
    watchlist: "watchlist",
    favorites: "favorites",
    movieDNA: "Movie DNA",
    basedOnMovies: (count: number) => `Based on your ${count} movies`,
    seeAll: "See all",
    otherGenre: "Other",
  },
  peopleLikeYou: {
    heading: "People like you",
    pelicoolasUser: "Pelicoolas user",
  },
  compatibility: {
    tasteMatch: "Taste Match",
    basedOn: "Based on movies, genres and people you both follow",
    pickForUs: "Pick something for us",
    pickReasonGenre: "Picked from a genre you both love",
    pickReasonPerson: "Picked via someone you both follow",
    pickReasonRandom: "Picked from your shared watchlist",
    inCommon: "In Common",
    onBothWatchlists: "On both watchlists",
    bothWatched: "Movies & shows both watched",
    genresInCommon: "Genres in common",
    peopleInCommon: "Actors & directors both follow",
    otherGenre: "Other",
    thisUser: "this user",
    compatibilityWith: (name: string) => `Compatibility with ${name}`,
  },
  search: {
    actorsDirectors: "Actors & directors",
    movies: "Movies",
    tvShows: "TV shows",
    somethingWentWrong: "Something went wrong. Please try again.",
    searchPlaceholderPerson: "Search actor or director...",
    searchPlaceholderAll: "Search actors, directors, movies, TV shows...",
    searchAriaAll: "Search actors, directors, movies, TV shows",
    searchAria: "Search",
    closeSearch: "Close search",
    noPeopleFound: "No people found. Try another name.",
    noPeopleFoundShort: "No people found.",
    noMoviesFoundShort: "No movies found.",
    noShowsFoundShort: "No TV shows found.",
    noMoviesFound: "No movies found. Try another title.",
    noShowsFound: "No shows found. Try another title.",
    couldntLoadPerson: "We couldn't load this filmography. Please try again.",
    couldntLoadMovies: "We couldn't load movies. Please try again.",
    couldntLoadShows: "We couldn't load shows. Please try again.",
    searchMovieTitle: "Search movie title...",
    searchTVTitle: "Search TV show title...",
    trendingThisWeek: "Trending this week",
    recentSearches: "Recent searches",
    removeFromRecent: (name: string) => `Remove ${name} from recent searches`,
    removedFromRecent: (name: string) => `Removed ${name} from recent searches`,
    removeFromRecentTooltip: "Remove from recent searches",
    people: (count: number, loading: boolean) =>
      `People${loading ? "" : ` (${count})`}`,
    moviesTab: (count: number, loading: boolean) =>
      `Movies${loading ? "" : ` (${count})`}`,
    tvTab: (count: number, loading: boolean) =>
      `TV${loading ? "" : ` (${count})`}`,
    noUsersFound: "No users found.",
    searchUsersAria: "Search users by username",
    searchUsersPlaceholder: "Find friends by username…",
    sent: "Sent",
    invite: "Invite",
    couldntSendInvite: "Couldn't send the invite. Please try again.",
    inviteSentTo: (username: string) => `Invite sent to @${username}`,
    pageHeading: "Search actors, directors, movies & TV shows",
    pageTitle: "Search — Pelicoolas",
    metaDescription:
      "Search actors, directors, movies, and TV shows — follow filmographies or add titles to your watchlist.",
  },
  friends: {
    heading: "Friends",
    metaDescription:
      "See what the people you follow have recently watched, added to their watchlist, or recommended.",
    followRequests: (count: number) => `Follow requests (${count})`,
    deny: "Deny",
    approve: "Approve",
    nowFriends: (name: string) => `You and ${name} are now friends`,
    couldntApprove: "Couldn't approve this request. Please try again.",
    denied: (name: string) => `Denied ${name}`,
    couldntDeny: "Couldn't deny this request. Please try again.",
    thisUser: "this user",
    pelicoolasUser: "Pelicoolas user",
  },
  invite: {
    invalidEmail: "Enter a valid email address.",
    couldntSend: "Couldn't send the invite.",
    couldntSendRetry: "Couldn't send the invite. Please try again.",
    inviteSentTo: (email: string) => `Invite sent to ${email}`,
    title: "Invite a friend",
    description:
      "Send an email invite to join Pelicoolas — you both unlock a badge once they join.",
    emailPlaceholder: "friend@example.com",
    messagePlaceholder: "Add a personal message (optional)",
    sending: "Sending…",
    sendInvite: "Send invite",
    sentInvites: "Sent invites",
    joined: "Joined",
    sent: "Sent",
  },
  followedPerson: {
    yearsOld: (age: number) => `${age} years old`,
    filmographyComplete: "Filmography complete",
    complete: "Complete",
    moviesToComplete: (remaining: number) =>
      `${remaining} movies to complete this filmography`,
    toGo: (remaining: number) => `${remaining} to go`,
    remaining: (watched: number, total: number, remaining: number) =>
      `${watched} / ${total} · ${remaining} remaining`,
  },
  department: {
    acting: "Acting",
    directing: "Directing",
    writing: "Writing",
    production: "Production",
    sound: "Sound",
    camera: "Camera",
    art: "Art",
    costumeMakeUp: "Costume & Make-Up",
    editing: "Editing",
    visualEffects: "Visual Effects",
    crew: "Crew",
    lighting: "Lighting",
  },
  personHeader: {
    viewPhotosOf: (name: string) => `View photos of ${name}`,
    onThisDay: (year: number, title: string) =>
      `On this day in ${year}, "${title}" was released.`,
    defaultBio: (name: string) =>
      `See ${name}'s full filmography and track which movies you've watched.`,
    female: "Female",
    male: "Male",
    nonBinary: "Non-binary",
    gender: "Gender",
    birthdayDeathday: "Birthday — Deathday",
    birthday: "Birthday",
    yearsOldRange: (start: string, end: string, age: number) =>
      `${start} — ${end} (${age} years old)`,
    yearsOldSingle: (date: string, age: number) => `${date} (${age} years old)`,
    placeOfBirth: "Place of Birth",
    knownFor: "Known For",
    knownCredits: "Known Credits",
    alsoKnownAs: "Also known as:",
    couldntLoadPhotos: "We couldn't load these photos. Please try again.",
    noPhotosAvailable: "No photos available.",
  },
  notifications: {
    label: "Notifications",
    labelUnread: (count: number) => `Notifications, ${count} unread`,
    loading: "Loading notifications…",
    empty:
      "No notifications yet — you'll hear about it when someone you follow has a new movie out, or recommends something.",
    newRelease: (name: string) => `${name} has a new movie`,
    recommendedMovie: (name: string) => `${name} recommended a movie`,
    recommendedShow: (name: string) => `${name} recommended a show`,
    recommendedPerson: (name: string) =>
      `${name} recommended an actor/director`,
  },
  board: {
    yourRecommendations: "Your recommendations",
    movieRecommendations: "Movie recommendations",
    ownerSubtitle:
      "Anyone with this link can see this board, no account needed.",
    visitorSubtitle: "Movies worth watching, picked by a Pelicoolas user.",
    copied: "Copied",
    copyLinkToShare: "Copy link to share",
    linkCopied: "Link copied",
    removed: (title: string) => `Removed ${title}`,
    couldntRemove: (title: string) =>
      `Couldn't remove "${title}". Please try again.`,
    recommendations: (count: number | null) =>
      `Recommendations${count !== null ? ` (${count})` : ""}`,
    emptyOwner:
      "Nothing here yet — open any movie and tap the star to recommend it.",
    emptyVisitor: "This board is empty for now.",
    trackYourOwn:
      "Track your own filmographies and build a board like this one.",
    tryPelicoolas: "Try Pelicoolas",
    viewDetailsFor: (title: string) => `View details for ${title}`,
    noPoster: "No poster",
    unknown: "Unknown",
    removeFrom: (title: string) => `Remove ${title} from your recommendations`,
    removeFromRecommendations: "Remove from recommendations",
    peopleRecommendations: (count: number | null) =>
      `Actors & directors${count !== null ? ` (${count})` : ""}`,
    removePersonFrom: (name: string) =>
      `Remove ${name} from your recommendations`,
    viewProfileOf: (name: string) => `View ${name}'s profile`,
  },
  connections: {
    heading: "Connections",
    metaDescription:
      "See how the movies and people in your filmography connect — shared cast, actors who worked together.",
    subtitle:
      "How the people you follow — and the movies they're in — overlap.",
    tabPeople: "People who worked together",
    tabCast: "Shared cast",
    tabMap: "Movie map",
    signInPrompt: "Sign in to see how your filmographies connect.",
    followSomePeople:
      "Follow a few actors or directors to see how their movies connect.",
    searchActorsDirectors: "Search actors & directors",
    noOverlapsYet:
      "No overlaps yet — the people you follow haven't shared a movie (that's in their tracked filmography).",
    scanDescription:
      "Checks the full cast of every movie in your filmography for actors who show up more than once — not just the people you follow.",
    limitedToFirst: (max: number) => ` Limited to the first ${max} movies.`,
    scanning: (progress: number, total: number) =>
      `Scanning ${progress}/${total}…`,
    rescan: "Re-scan",
    findSharedActors: "Find shared actors",
    noSharedActor: "No actor appears in more than one of these movies.",
    movies: (count: number) => `— ${count} movies`,
    exploreNeighborhood: "Explore any movie's neighborhood — inspired by",
    withPostersLayout: ", with posters, live layout, and pan/zoom.",
    viewDetailsFor: (title: string) => `View details for ${title}`,
    noPoster: "No poster",
    unknown: "Unknown",
  },
  movieMap: {
    resetMap: "Reset map",
    addAnotherMovie: "Add another movie…",
    searchToStart: "Search a movie to start…",
    loading: "Loading",
    view: (title: string) => `View ${title}`,
    searchAbove:
      "Search a movie above to map out what's similar to it. Click any result on the map to pull in its own similar movies too — the map keeps growing, nothing gets replaced.",
    scrollToZoom:
      "Scroll to zoom, drag to pan. Click a poster to pull in what's similar to it — the highlighted one is your current focus.",
    atSizeLimit: " Map is at its size limit.",
    viewDetailsFor: (title: string) => `View details for ${title}`,
    viewDetails: "View details",
    metaDescription:
      "Explore movies through what's similar to them — click your way from one to the next.",
  },
  usernamePrompt: {
    invalidUsername: "3-20 characters: letters, numbers, underscore.",
    usernameTaken: "That username is taken. Try another.",
    pickUsername: "Pick a username",
    description: "So friends can find you and send you a follow request.",
    placeholder: "username",
    ariaLabel: "Username",
    checking: "Checking…",
    continue: "Continue",
  },
  badge: {
    couldntRender: "Couldn't render this badge. Please try again.",
    shared: (label: string) => `Shared "${label}" badge`,
    couldntShare: "Couldn't share this badge. Please try again.",
    downloaded: (label: string) => `Downloaded "${label}" badge`,
    download: "Download",
    sharing: "Sharing…",
    share: "Share",
    shareBadge: (label: string) => `Share "${label}" badge`,
    shareBadgeTooltip: "Share badge",
    badgeAlt: (label: string) => `"${label}" badge`,
    justEarned: "You just unlocked this — share it?",
  },
  people: {
    heading: "People",
    metaDescription:
      "Discover people on Pelicoolas, see who you follow, and who follows you.",
    discover: "Discover",
    following: "Following",
    followers: "Followers",
    tabsLabel: "People",
    signInPrompt: "Sign in to see who you follow and who follows you.",
    discoverHeading: "Discover people",
    newOnPelicoolas: "New on Pelicoolas",
    emptyDiscover: "No one to show yet. Try searching by username.",
    emptyFollowing: "You're not following anyone yet.",
    emptyFollowingCta: "Discover people",
    emptyFollowers: "No followers yet.",
    emptyFollowersCta: "Share my profile",
    couldntLoad: "Couldn't load people.",
    retry: "Retry",
    searching: "Searching…",
    couldntSearch: "Couldn't search users. Please try again.",
  },
  cards: {
    viewDetailsFor: (title: string) => `View details for ${title}`,
    noPoster: "No poster",
    releaseUnknown: "Release date: Unknown",
    goToFilmography: (name: string) => `Go to ${name}'s filmography`,
    goToSlide: (index: number, total: number) =>
      `Go to slide ${index} of ${total}`,
    scrollLeft: "Scroll left",
    scrollRight: "Scroll right",
    unknownYear: "Unknown",
    notInFollowed: "Not part of a followed filmography",
    removedFromWatchlist: (title: string) => `Removed ${title} from watchlist`,
  },
  homeMeta: {
    title: "Pelicoolas — Track actor and director filmographies",
    description:
      "Follow your favorite actors and directors and track which of their movies you've already watched.",
  },
  heroes: {
    welcomeHeading: "Track the filmographies of the people you follow",
    seeDemo: "See how it works",
    welcomeBody:
      "Follow your favorite actors and directors, track what you've already watched, and never miss what they release next.",
    searchActorsDirectors: "Search actors & directors",
    findFriendsTitle: "Find your friends",
    findFriendsBody:
      "Search by username, send a follow request, and see what they're watching, adding, and recommending.",
    findFriendsCta: "Find friends",
    newOnPelicoolas: "New on Pelicoolas",
    betaBadge: "Beta",
    betaNote:
      "We're in beta — your ideas shape what we build next. Tell us on Instagram @pelicool.as.",
  },
  friendsPage: {
    heading: "Friends",
    signInPrompt: "Sign in to see what the people you follow are watching.",
    notFollowingYet:
      "You're not following anyone yet. Search for a friend's username above, or ask them for their profile link.",
    myProfile: "My profile",
    noActivity: "No activity yet.",
    watched: "Watched",
    addedToWatchlist: "Added to watchlist",
    recommended: "Recommended",
  },
  movie: {
    markWatched: "Mark as watched",
    alreadyWatched: "Already watched",
    addToWatchlist: "Add to watchlist",
    inWatchlist: "In watchlist",
    recommendThis: "Recommend this movie",
    removeFromRecommendations: "Remove from recommendations",
    addToBoardAria: (title: string) =>
      `Add ${title} to your recommendations board`,
    removeFromBoardAria: (title: string) =>
      `Remove ${title} from your recommendations board`,
    boardChanged: (title: string, added: boolean) =>
      `${added ? "Added" : "Removed"} ${title} ${added ? "to" : "from"} your recommendations board`,
    couldntUpdate: (title: string) =>
      `Couldn't update "${title}". Please try again.`,
    rateThisMovie: "Rate this movie",
    rateCount: (n: number) => `Rate ${n} ${n === 1 ? "crispeta" : "crispetas"}`,
    rated: (n: number) => `Rated ${n} ${n === 1 ? "crispeta" : "crispetas"}`,
    yourRating: "Your rating",
    couldntRate: "Couldn't save your rating. Please try again.",
    unknown: "Unknown",
    minutes: (count: number) => `${count} min`,
    seasons: (count: number) =>
      `${count} ${count === 1 ? "season" : "seasons"}`,
    couldntLoadShow: "We couldn't load this show. Please try again.",
    couldntLoadMovie: "We couldn't load this movie. Please try again.",
    retry: "Try again",
    close: "Close",
    signInToTrack: (tv: boolean) =>
      `to track, save, or recommend ${tv ? "shows" : "movies"}`,
    viewInMovieMap: "View in Movie Map",
    viewFullPage: "View full page",
    directedBy: "Directed by",
    writtenBy: "Written by",
    musicBy: "Music by",
    createdBy: "Created by",
    youMightLike: "You might also like",
    gallery: "Gallery",
    videos: "Videos",
    openStill: (title: string) => `View a still from ${title}`,
    themes: "Themes",
    watchTrailer: "Watch trailer",
    trailerOf: (title: string) => `${title} — trailer`,
    similarMovies: "Similar movies",
    noOverview: "No overview available.",
    cast: "Cast",
    whereToWatch: "Where to watch",
    stream: "Stream",
    rent: "Rent",
    buy: "Buy",
    justWatchNote:
      "Streaming availability via JustWatch, may not be complete or 100% accurate.",
  },
  followPerson: {
    now: (name: string) => `Now following ${name}`,
    unfollowed: (name: string) => `Unfollowed ${name}`,
    following: "Following",
    follow: "+ Follow",
  },
  recommendPerson: {
    now: (name: string) => `Recommended ${name}`,
    removed: (name: string) => `Removed ${name} from your recommendations`,
    recommended: "Recommended",
    recommend: "Recommend",
  },
  badges: {
    personComplete: (name: string) => `Completed ${name}`,
    personCompleteDesc: (name: string) =>
      `Watched all the movies in ${name}'s filmography.`,
    filmographyMilestone: (n: number) => `${n} Filmographies Complete`,
    filmographyMilestoneDesc: (n: number) =>
      `Completed ${n} followed filmographies.`,
    leadingRole: "Leading Role",
    leadingRoleDesc: "Completed your first actor's filmography.",
    directorsCut: "Director's Cut",
    directorsCutDesc: "Completed your first director's filmography.",
    watchlistMilestone: (n: number) => `Watchlist of ${n}+`,
    watchlistMilestoneDesc: (n: number) =>
      `Kept ${n} or more movies on your watchlist.`,
    fullRetrospective: (name: string) => `${name}: Full Retrospective`,
    fullRetrospectiveDesc: (name: string) =>
      `Watched ${name}'s movies across many different decades.`,
    halloweenMarathon: "Halloween Marathon",
    halloweenMarathonDesc: "Watched all 31 horror movies before October 31.",
    collectionComplete: (name: string) => `Completed ${name}`,
    collectionCompleteDesc: (name: string) =>
      `Watched every movie in the ${name}.`,
    caughtUp: (name: string) => `Caught up with ${name}`,
    caughtUpDesc: (name: string) =>
      `Watched everything by ${name} before their next release.`,
    referralInviter: "Matchmaker",
    referralInviterDesc: "A friend you invited joined Pelicoolas.",
    referralInvitee: "Welcomed In",
    referralInviteeDesc: "Joined Pelicoolas through a friend's invite.",
  },
  halloween: {
    heroTitle: "31 horror movies before October 31",
    heroBody:
      "Build your Halloween list, watch one a day, and earn the Halloween Marathon badge.",
    heroCta: "Build my list",
    heading: "Halloween challenge",
    metaDescription:
      "31 horror movies to watch before October 31. Build your list and earn the Halloween Marathon badge.",
    subtitle: "31 horror movies to watch before October 31.",
    daysLeft: (n: number) => `${n} ${n === 1 ? "day" : "days"} left`,
    signInPrompt: "Sign in to build your Halloween list.",
    pickTitle: "Pick your 31",
    pickBody:
      "We picked the best-known horror you haven't seen yet. Swap any of them.",
    selected: (n: number, total: number) => `${n}/${total} selected`,
    save: "Save my list",
    saving: "Saving…",
    saved: "List saved",
    couldntSave: "Couldn't save your list. Please try again.",
    couldntLoad: "Couldn't load horror movies.",
    retry: "Retry",
    edit: "Edit list",
    cancel: "Cancel",
    progress: (watched: number, total: number) => `${watched}/${total} watched`,
    complete: "Challenge complete — you earned the Halloween Marathon badge.",
    tooMany: (total: number) => `Pick at most ${total}.`,
    select: (title: string) => `Select ${title}`,
    deselect: (title: string) => `Remove ${title} from the list`,
    share: "Share my list",
    selectForMe: "Pick for me",
    loadMore: "Load more",
    loadingMore: "Loading…",
    searchPlaceholder: "Search a movie to add…",
    searchAria: "Search movies to add to your list",
    noResults: "No movies found.",
    searchError: "Couldn't search right now. Please try again.",
    clearAll: "Clear all",
    shareTitle: "My Halloween list",
    shareText: (watched: number, total: number, titles: string) =>
      `My Halloween challenge — ${watched}/${total} watched:\n${titles}\n\nBuild yours on Pelicoolas:`,
    listCopied: "List copied to clipboard",
    couldntShare: "Couldn't share your list. Please try again.",
  },
  growth: {
    shareMyProfile: "Share my profile",
    shareTitle: "My Pelicoolas profile",
    shareText:
      "Check out what I've watched on Pelicoolas — follow me to compare our taste in movies.",
    linkCopied: "Link copied",
    couldntShare: "Couldn't share your profile. Please try again.",
    invitePromptTitle: "Enjoying Pelicoolas?",
    invitePromptBody:
      "Invite a friend to follow you — you'll see how your taste in movies compares.",
    invitePromptCta: "Invite a friend",
    invitePromptDismiss: "Not now",
  },
  wrapped: {
    metaDescription: "Your personal viewing stats across everyone you follow.",
    signInToSeeStats: "Sign in to see your stats.",
    emptyFollowSomeone:
      "Follow someone and mark a few movies watched to see your stats here.",
    emptyMarkSome: "Mark a few movies as watched to see your stats here.",
    moviesWatched: "Movies watched",
    mostWatched: "Most watched",
    movieCount: (count: number) => `${count} movies`,
    favoriteDecade: "Favorite decade",
    moviesFromThen: (count: number) => `${count} movies from then`,
  },
  privacy: {
    title: "Privacy & Data Policy — Pelicoolas",
    metaDescription:
      "What Pelicoolas collects, why, and your rights over your data.",
    heading: "Privacy & Data Policy",
    lastUpdated: "Last updated: September 2026",
    noSellHeading: "We don't sell or share your data",
    noSellBody:
      "Pelicoolas does not sell, rent, or share your personal data with advertisers, data brokers, or any third party for marketing purposes. We don't run ads. The only places your data goes are the service providers below, strictly to make the app work.",
    whatWeCollectHeading: "What we collect",
    accountInfoLabel: "Account info",
    accountInfoBody:
      "your name, email, and profile photo, from Google Sign-In. We never see or store your Google password.",
    activityLabel: "Your activity in the app",
    activityBody:
      "people you follow, movies you mark watched or add to your watchlist, badges you earn. This is what makes the app work — tracking filmographies.",
    publicProfileLabel: "Public profile",
    publicProfileBefore:
      "if you use the follow-other-users feature, your display name and photo become visible to anyone with your profile link (",
    publicProfileAfter:
      "). Your watched movies and watchlist are visible only to people you've approved as followers. Nothing else is public unless you explicitly share it (e.g. your recommendations board).",
    analyticsLabel: "Basic usage analytics",
    analyticsBody:
      "page views and performance metrics via Vercel Analytics — aggregated, not tied to your identity beyond what's needed to render a chart.",
    whoElseHeading: "Who else touches your data",
    firebaseLabel: "Firebase (Google)",
    firebaseBody:
      "hosts our database and handles sign-in. Your account and app data live there.",
    vercelLabel: "Vercel",
    vercelBody: "hosts the app itself and its analytics.",
    tmdbLabel: "TMDB",
    tmdbBody:
      "we query TMDB's API server-side for movie and person data (posters, cast, ratings). We don't send TMDB any information that identifies you — just the movie/person IDs needed to fetch public data.",
    noAdvertisingBody:
      "None of these providers are permitted to use your data for their own advertising.",
    cookiesHeading: "Cookies & local storage",
    cookiesBody:
      "We use your browser's local storage for things like your theme preference, view settings, and offline caching (this app works as an installable PWA). We don't use tracking cookies or third-party ad cookies.",
    yourRightsHeading: "Your rights",
    accessExportLabel: "Access & export",
    accessExportBody: (exportDataLabel: string) =>
      `download everything you've stored at any time from your account menu ("${exportDataLabel}").`,
    deletionLabel: "Deletion",
    deletionBody:
      "email us (below) to request full account deletion, and we'll remove your data from our database.",
    correctionLabel: "Correction",
    correctionBody:
      "your name/photo come from Google; update them there and they'll sync here next time you sign in.",
    gdprCcpaBody:
      "If you're in the EU/UK, these map to your GDPR rights of access, erasure, and data portability. If you're in California, this covers your CCPA rights — and to be explicit: we do not sell your personal information.",
    childrenHeading: "Children",
    childrenBody:
      "Pelicoolas isn't directed at children under 13, and we don't knowingly collect data from them.",
    contactHeading: "Contact",
    contactBody:
      "Questions about this policy or a data request? Reach out via the contact info on the app's GitHub repository.",
  },
  browse: {
    genreTitle: (name: string) => `${name} movies`,
    genreDescription: (name: string) =>
      `The most popular ${name.toLowerCase()} movies right now. Open one to see the cast, where to watch it and add it to your watchlist.`,
    keywordTitle: (name: string) => `Movies about: ${name}`,
    keywordDescription: (name: string) =>
      `Popular movies tagged "${name}". Open one to see the cast and where to watch it.`,
    notFound: "We couldn't find that list.",
    pagination: "Pagination",
    previous: "Previous",
    next: "Next",
    pageOf: (page: number, total: number) => `Page ${page} of ${total}`,
  },
  trending: {
    heading: "Trending",
    metaDescription:
      "What people are watching right now: movies in theaters near you and what's trending today.",
    subtitle: "What everyone is watching, updated through the day.",
    inTheaters: (country: string) => `In theaters in ${country}`,
    moviesToday: "Movies trending today",
    showsToday: "Shows trending today",
  },
  collection: {
    label: "Collection",
    movieCount: (n: number) => `${n} ${n === 1 ? "movie" : "movies"}`,
    metaDescription: (name: string, n: number) =>
      `${name}: all ${n} movies in release order. Track which ones you've watched.`,
    notFound: "We couldn't find that collection.",
    comingSoon: "Coming soon",
    unknownYear: "TBA",
    progress: (watched: number, total: number) =>
      `${watched} of ${total} movies watched`,
    complete: "You've completed the whole collection!",
    partOf: (name: string) => `Part of the ${name}`,
  },
  upcoming: {
    heading: "Upcoming movies",
    metaDescription:
      "Movies coming soon to theaters, by release date. Add the ones you want to see to your watchlist.",
    subtitle: "Coming soon to theaters — bookmark what you don't want to miss.",
    couldntLoad: "We couldn't load upcoming movies. Please try again later.",
    today: "Today",
    tomorrow: "Tomorrow",
    inDays: (n: number) => `In ${n} days`,
  },
  demo: {
    title: "See how Pelicoolas works",
    metaDescription:
      "A look at tracking filmographies on Pelicoolas: follow an actor or director, check off what you've watched, and see exactly what's left.",
    sampleHeading: "This is what your progress looks like",
    sampleBody:
      "Example data — follow any actor or director and your own movies get checked off like this.",
    progress: (watched: number, total: number) =>
      `${watched} of ${total} movies watched`,
  },
  notFoundPage: {
    title: "Page not found",
    body: "That page doesn't exist or was moved. Search for a movie, show or person, or pick up from what's trending.",
    search: "Search",
    trending: "See what's trending",
    home: "Go home",
    movieTitle: "We couldn't find that movie",
    showTitle: "We couldn't find that show",
    personTitle: "We couldn't find that person",
    loadErrorTitle: "Something went wrong",
    tryAgain: "Try again",
  },
  signInHero: {
    sections: {
      demo: {
        title: "Your movie progress, always visible",
        body: "Follow the actors and directors you love, check off what you've watched and see how much is left to complete their filmography.",
      },
      watchlist: {
        title: "Your watchlist",
        body: "Save the movies and shows you want to watch next, see how long they are, and never lose track of a recommendation.",
      },
      peopleMovies: {
        title: "Every movie from the people you follow",
        body: "All the films of the actors and directors you follow, in one catalog you can filter by genre, subcategory and decade.",
      },
      suggestions: {
        title: "Movies picked for you",
        body: "Suggestions drawn from the movies you rate highest, with everything you've already watched or saved left out.",
      },
      watched: {
        title: "Everything you've watched",
        body: "Your full viewing history in one place: filter by genre, group by year or by person, and rate each movie with popcorns.",
      },
      friends: {
        title: "See what your friends watch",
        body: "Follow friends to see their activity, compare tastes and find the actors and directors you have in common.",
      },
      connections: {
        title: "Connections between movies",
        body: "Discover which actors show up across the filmographies you follow and how their movies connect.",
      },
      people: {
        title: "People on Pelicoolas",
        body: "Find other movie lovers, follow them and see who follows you.",
      },
      lists: {
        title: "Your own movie lists",
        body: 'Create lists like "Found footage" or "Colombian movies" and share them with a single link.',
      },
      import: {
        title: "Bring your movies over",
        body: "Import your Letterboxd or IMDb history and watchlist in one go, no retyping.",
      },
      halloween: {
        title: "Halloween challenge",
        body: "Pick 31 horror movies, watch one a day before October 31 and earn the Halloween Marathon badge.",
      },
      wrapped: {
        title: "Your movie Wrapped",
        body: "See your total watched, your most-followed person and your favorite decade.",
      },
    },
  },
  lists: {
    heading: "My lists",
    metaDescription: "Create and share your own movie lists.",
    subtitle: "Create and share your own movie lists.",
    signInPrompt: "Sign in to create and manage your lists.",
    newListPlaceholder: "List name…",
    create: "Create list",
    creating: "Creating…",
    couldntCreate: "Couldn't create the list. Please try again.",
    emptyState: "No lists yet — create one above.",
    suggestedHeading: "Suggested lists",
    suggestedSubtitle: "Ready-made lists you can add to your account and edit.",
    addSuggested: "Add to my lists",
    suggestedAlreadyAdded: "Already in your lists",
    suggestedAdded: (name: string, count: number) =>
      `Added "${name}" with ${count} movies`,
    couldntAddSuggested: (name: string) =>
      `Couldn't add "${name}". Please try again.`,
    movieCount: (count: number) =>
      `${count} ${count === 1 ? "movie" : "movies"}`,
    deleteList: "Delete list",
    deleteConfirm: (name: string) => `Delete "${name}"? This can't be undone.`,
    deleted: "List deleted",
    couldntDelete: "Couldn't delete the list. Please try again.",
    renameList: "Rename list",
    renamePrompt: "New name",
    couldntRename: "Couldn't rename the list. Please try again.",
    notFound: "This list doesn't exist.",
    backToLists: "My lists",
    ownerSubtitle:
      "Anyone with this link can see this list, no account needed.",
    visitorSubtitle: "A movie list shared by a Pelicoolas user.",
    copyLinkToShare: "Copy link to share",
    copied: "Copied!",
    linkCopied: "Link copied",
    searchPlaceholder: "Search a movie to add…",
    searchAria: "Search a movie to add",
    searchError: "Couldn't search. Please try again.",
    noResults: "No results.",
    searchResults: "Search results",
    inThisList: (count: number | null) =>
      `In this list${count !== null ? ` (${count})` : ""}`,
    added: (title: string) => `Added ${title}`,
    addTo: (title: string) => `Add ${title} to this list`,
    couldntAdd: (title: string) => `Couldn't add "${title}". Please try again.`,
    removed: (title: string) => `Removed ${title}`,
    couldntRemove: (title: string) =>
      `Couldn't remove "${title}". Please try again.`,
    removeFrom: (title: string) => `Remove ${title} from this list`,
    emptyOwner: "Nothing here yet — search above and add a movie.",
    emptyVisitor: "This list is empty for now.",
    trackYourOwn: "Make your own shareable movie lists.",
    tryPelicoolas: "Try Pelicoolas",
    viewDetailsFor: (title: string) => `View details for ${title}`,
    noPoster: "No poster",
    unknown: "Unknown",
  },
  import: {
    heading: "Import your movies",
    subtitle:
      "Already tracking your watched movies elsewhere? Bring them over in one shot.",
    signInPrompt: "Sign in to import your movies.",
    chooseFile: "Choose a CSV file",
    supportedFormats:
      "Letterboxd (watched.csv, watchlist.csv) or IMDb (ratings.csv, WATCHLIST.csv) exports.",
    couldntRead:
      "Couldn't find a title column in that file. Make sure it's an unmodified export.",
    rowsFound: (n: number) =>
      `${n} ${n === 1 ? "movie" : "movies"} found in the file.`,
    destWatchlist: "Add to watchlist",
    destWatched: "Mark as watched",
    matchOnTmdb: "Find these on TMDB",
    matching: "Searching…",
    couldntMatch: "Couldn't match your movies. Please try again.",
    matchSummary: (matched: number, total: number) =>
      `Matched ${matched} of ${total}. Uncheck anything you don't want to import.`,
    notFound: "not found",
    include: (title: string) => `Include ${title}`,
    exclude: (title: string) => `Exclude ${title}`,
    importSelected: (n: number) =>
      `Import ${n} ${n === 1 ? "movie" : "movies"}`,
    importing: "Importing…",
    couldntImport: "Couldn't import your movies. Please try again.",
    imported: (n: number) => `Imported ${n} ${n === 1 ? "movie" : "movies"}`,
    viewWatchlist: "View watchlist",
    viewWatched: "View watched",
  },
};

export type Dictionary = typeof en;
