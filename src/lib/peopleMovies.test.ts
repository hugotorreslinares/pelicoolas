import { describe, expect, it } from "bun:test";
import {
  pageWindow,
  parsePeopleMoviesView,
  peopleMoviesViewToSearch,
} from "./peopleMovies";

describe("people movies view <-> URL", () => {
  it("round-trips filters and page", () => {
    const view = {
      selection: { genreId: 27, keywordId: 12377, decade: 1980 },
      page: 3,
      unseen: false,
    };
    const search = peopleMoviesViewToSearch(view);
    expect(search).toBe("?genre=27&keyword=12377&decade=1980&page=3");
    expect(parsePeopleMoviesView(search)).toEqual(view);
  });

  it("keeps a decade without a genre and omits page 1", () => {
    const view = {
      selection: { genreId: null, keywordId: null, decade: 1990 },
      page: 1,
      unseen: false,
    };
    expect(peopleMoviesViewToSearch(view)).toBe("?decade=1990");
    expect(parsePeopleMoviesView("?decade=1990")).toEqual(view);
  });

  it("keeps the unseen flag and drops the page with it", () => {
    const view = {
      selection: { genreId: 27, keywordId: null, decade: null },
      page: 4,
      unseen: true,
    };
    expect(peopleMoviesViewToSearch(view)).toBe("?genre=27&unseen=1");
    expect(parsePeopleMoviesView("?genre=27&unseen=1")).toEqual({
      ...view,
      page: 1,
    });
  });

  it("falls back to page 1 and drops unknown values", () => {
    expect(parsePeopleMoviesView("?page=0&genre=999").page).toBe(1);
    expect(parsePeopleMoviesView("?page=abc").page).toBe(1);
    expect(parsePeopleMoviesView("?genre=999").selection.genreId).toBeNull();
    expect(peopleMoviesViewToSearch(parsePeopleMoviesView(""))).toBe("");
  });
});

describe("pageWindow", () => {
  it("shows everything for a short list", () => {
    expect(pageWindow(2, 3)).toEqual([1, 2, 3]);
  });

  it("marks gaps around the current page", () => {
    expect(pageWindow(1, 20)).toEqual([1, 2, null, 20]);
    expect(pageWindow(10, 20)).toEqual([1, null, 9, 10, 11, null, 20]);
    expect(pageWindow(20, 20)).toEqual([1, null, 19, 20]);
  });
});
