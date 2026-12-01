import React from "react";
import { FiSearch } from "react-icons/fi";
import { LuSlidersHorizontal } from "react-icons/lu";
import EventItemCard from "../../components/EventItemCard";
import { useDispatch, useSelector } from "react-redux";
import { useSearchParams } from "react-router";
import { getCategoriesThunk } from "../../redux/slices/categoriesSlices";
import { getEventThunk } from "../../redux/slices/eventSlices";

const sorted = {
  Upcoming: "upcoming",
  "Almost Full": "almost_full",
  "Recently Adedd": "recent",
  "Most Popular": "popular",
};
const LIMIT = 6;

function EventPage() {
  const [showFilter, setShowFilter] = React.useState(false);
  const [searchParams, setSearchParams] = useSearchParams();
  const dispatch = useDispatch();
  const { categories } = useSelector((state) => state.categories);
  const { events, page, hasMore, totalItems } = useSelector(
    (state) => state.events,
  );
  const requestRef = React.useRef(null);
  const search = searchParams.get("search") || "";
  const location = searchParams.get("location") || "";
  const category = searchParams.get("category") || "";
  const sort = searchParams.get("sort") || "Upcoming";
  const locations = ["Bandung", "Jakarta", "Surabaya", "Yogyakarta", "Online"];

  const sortBy = Object.keys(sorted);

  React.useEffect(() => {
    dispatch(getCategoriesThunk());
  }, [dispatch]);

  React.useEffect(() => {
    const timer = setTimeout(() => {
      requestRef.current = dispatch(
        getEventThunk({
          page: 1,
          limit: LIMIT,
          category: category,
          location: location,
          sort: sorted[sort],
        }),
      );
    }, 300);
    return () => {
      clearTimeout(timer);
      requestRef.current?.abort();
    };
  }, [dispatch, location, category, sort]);

  const handleShowFilter = () => {
    setShowFilter((prev) => !prev);

    return;
  };

  const handleLoadMore = () => {
    dispatch(
      getEventThunk({
        page: page + 1,
        limit: LIMIT,
        category: category,
        location: location,
        sort: sorted[sort],
      }),
    );
  };
  const updateParam = (key, value, defaultValue = "") => {
    setSearchParams((prev) => {
      const params = new URLSearchParams(prev);
      if (key && key !== defaultValue) params.set(key, value);
      return params;
    });
  };
  return (
    <main className="min-h-screen">
      <div className="bg-white border-b border-gray-200">
        <div className="mx-auto px-6">
          <form className="w-full flex gap-2 items-center py-4">
            <div className="w-full relative">
              <FiSearch
                className="absolute left-3 top-1/2 -translate-y-1/2"
                color="gray"
              />

              <input
                className="w-full bg-gray-100 rounded-lg px-9 py-2.5 focus:outline-primary text-color-text"
                type="text"
                id="search"
                name="search"
                value={search}
                placeholder="Search events..."
                onChange={(e) => updateParam("search", e.target.value)}
              />
            </div>
            <button
              onClick={handleShowFilter}
              type="button"
              className={`flex items-center gap-2  px-3 py-2.5 rounded-lg whitespace-nowrap cursor-pointer ${showFilter ? "border border-orange-500 text-orange-500" : "border border-gray-300"}`}
            >
              <LuSlidersHorizontal />
              Filters
            </button>
          </form>
          {showFilter && (
            <div className="flex flex-col gap-4 pb-5">
              <div>
                <p className="text-color-text text-sm mb-2">CATEGORY</p>
                <div className="flex gap-2 flex-wrap">
                  <button
                    onClick={() => updateParam("category", "")}
                    className={`border border-gray-300 px-3 py-1 rounded-lg  $ cursor-pointer ${category === "" ? "bg-primary text-white" : " text-color-text"}`}
                  >
                    All
                  </button>
                  {categories?.data?.map((item) => (
                    <button
                      className={`border border-gray-300 px-3 py-1 rounded-lg  $ cursor-pointer ${category === String(item.id) ? "bg-primary text-white" : " text-color-text"}`}
                      key={item.id}
                      onClick={() => updateParam("category", String(item.id))}
                    >
                      {item.name}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <p className="text-color-text text-sm mb-2">LOCATION</p>

                <div className="flex gap-2 flex-wrap">
                  <button
                    onClick={()=> updateParam("location", "")}
                    className={`border border-gray-300 px-3 py-1 rounded-lg  $ cursor-pointer ${location === "" ? "bg-primary text-white" : " text-color-text"}`}
                  >
                    All Location
                  </button>
                  {locations.map((item) => (
                    <button
                      className={`border border-gray-300 px-3 py-1 rounded-lg  $ cursor-pointer ${location === item ? "bg-primary text-white" : " text-color-text"}`}
                      key={item}
                      onClick={() => updateParam("location", item)}
                    >
                      {item}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <p className="text-color-text text-sm mb-2">SORT BY</p>
                <div className="flex gap-2 flex-wrap">
                  {sortBy.map((item) => (
                    <button
                      className={`border border-gray-300 px-3 py-1 rounded-lg  $ cursor-pointer ${sort === item ? "bg-primary text-white" : " text-color-text"}`}
                      key={item}
                      onClick={() => updateParam("sort", item)}
                    >
                      {item}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
      <section className="mx-auto p-6">
        <p className="text-color-text mb-4">
          <span className="font-bold">{totalItems}</span> events found
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
          {events?.map((event) => (
            <EventItemCard key={event.id} event={event} />
          ))}
        </div>
        <div className="flex justify-center p-6">
          {hasMore && (
            <button
              onClick={handleLoadMore}
              className="border border-gray-500 text-color-text rounded-lg px-3 py-1 cursor-pointer"
            >
              Load more events
            </button>
          )}
        </div>
      </section>
    </main>
  );
}
export default EventPage;
