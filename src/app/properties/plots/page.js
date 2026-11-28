"use client"

import { useState, useEffect } from "react"
import { useSearchParams } from "next/navigation"
import { SearchPropApi } from "@/utils/propertyApi"
import { formatPrice, formatSize } from "@/utils/formatUtils"
import { Filter, FilterIcon, List, Moon, Sun } from "lucide-react"
import ContactButtons from "@/components/ui/ContactButtons"
import PaginationControls from "@/components/ui/PaginationControls"
import FilterBar from "@/components/FilterBar"
import LocationSelect from "@/components/ui/LocationSelect"
import ContactPopup from "@/components/ui/ContactPopup"
import TableHeader from "./TableHeader"
import SortModal from "@/components/ui/SortModal"
import ListingLocationButton from "@/components/plotFinder/ListingLocationButton"

export default function PlotsPage() {
  const handleFiltersChange = (filters) => {
    updateUrlParams(filters)
  }
  const searchParams = useSearchParams()
  const [filtersVisible, setFiltersVisible] = useState(false)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [plots, setPlots] = useState([])
  const [id, setId] = useState([])
  const [currentPage, setCurrentPage] = useState(1)
  const [isPopupOpen, setIsPopupOpen] = useState(false)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [sortConfig, setSortConfig] = useState({
    key: null,
    direction: "asc",
  })
  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    totalItems: 0,
  })
  const [tableTheme, setTableTheme] = useState("dark")
  const [mapNotice, setMapNotice] = useState("")

  useEffect(() => {
    const fetchPlots = async () => {
      try {
        setLoading(true)
        setError(null)
        const result = await SearchPropApi({
          area: searchParams.get("area") || "",
          size_min: searchParams.get("min_size") || "",
          size_max: searchParams.get("max_size") || "",
          price_min: searchParams.get("min_price") || "",
          price_max: searchParams.get("max_price") || "",
          pool: searchParams.get("pool") || "all",
          type: searchParams.get("type") || "Plot",
          page: currentPage,
        })

        if (result.data?.prop_page?.properties) {
          setPlots(result.data.prop_page.properties)
          setPagination({
            currentPage: result.data.prop_page.metadata.current_page,
            totalPages: result.data.prop_page.metadata.total_pages,
            totalItems: result.data.prop_page.metadata.total_prop,
          })
        } else {
          setError("No plots found")
          setPlots([])
        }
      } catch (err) {
        console.error("Error fetching plots:", err)
        setError("Failed to fetch plots. Please try again.")
        setPlots([])
      } finally {
        setLoading(false)
      }
    }

    fetchPlots()
  }, [searchParams, currentPage])

  const handleSort = (key) => {
    let direction = "asc"
    if (sortConfig.key === key && sortConfig.direction === "asc") {
      direction = "desc"
    }
    setSortConfig({ key, direction })
  }

  const sortedPlots = [...plots].sort((a, b) => {
    if (sortConfig.key) {
      const getNestedValue = (obj, key) => {
        if (key.includes(".")) {
          const keys = key.split(".")
          return keys.reduce((o, k) => (o ? o[k] : undefined), obj) || ""
        }
        return obj[key] || ""
      }

      const valueA = getNestedValue(a, sortConfig.key)
      const valueB = getNestedValue(b, sortConfig.key)

      if (valueA < valueB) {
        return sortConfig.direction === "asc" ? -1 : 1
      }
      if (valueA > valueB) {
        return sortConfig.direction === "asc" ? 1 : -1
      }
    }
    return 0
  })

  const handlePreviousPage = () => {
    if (pagination.currentPage > 1) {
      setCurrentPage(pagination.currentPage - 1)
    }
  }

  const handleNextPage = () => {
    if (pagination.currentPage < pagination.totalPages) {
      setCurrentPage(pagination.currentPage + 1)
    }
  }

  const toggleTableTheme = () => {
    setTableTheme((prev) => (prev === "dark" ? "light" : "dark"))
  }

  const isDark = tableTheme === "dark"

  const truncateRemarks = (text) => {
    if (!text) return ""
    const words = text.split(" ")
    if (words.length > 2) {
      return words.slice(0, 2).join(" ") + "..."
    }
    return text
  }

  const updateUrlParams = (filters) => {
    const params = new URLSearchParams(searchParams)
    Object.entries(filters).forEach(([key, value]) => {
      if (value) {
        params.set(key, value)
      } else {
        params.delete(key)
      }
    })
    window.history.replaceState(null, "", `?${params.toString()}`)
  }

  return (
    <div className="min-h-screen bg-gray-900">
      <div className="pt-20 px-2">
        <div className="max-w-7xl mx-auto">
          <div className="bg-gray-800 rounded-lg shadow-sm overflow-hidden">
            {loading ? (
              <div className="flex justify-center items-center h-96">
                <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-primary"></div>
              </div>
            ) : error ? (
              <div className="p-4 text-center text-red-400">{error}</div>
            ) : (
              <div className="overflow-x-auto">
                {/* Desktop Header: Single row with h2, location select, buttons */}
                <div className="px-4 hidden sm:block">
                  <div className="flex items-center justify-between">
                    <h2 className="text-xl font-semibold text-white rounded-lg px-4 py-3 shadow-md">
                      Plot Listings
                    </h2>
                    <LocationSelect onChange={handleFiltersChange} />
                    <div className="flex items-center space-x-2">
                      <button
                        className="px-4 py-2 text-white rounded-full shadow-lg hover:scale-110 transition-transform duration-300"
                        onClick={() => setIsModalOpen(true)}>
                        <List className="text-white" size={20} />
                      </button>
                      <SortModal
                        isOpen={isModalOpen}
                        onClose={() => setIsModalOpen(false)}
                        handleSort={handleSort}
                      />
                      <button
                        onClick={() => setFiltersVisible(!filtersVisible)}
                        className="px-4 py-2 text-white rounded-full shadow-lg hover:scale-110 transition-transform duration-300">
                        <Filter size={20} />
                      </button>
                      <button
                        onClick={toggleTableTheme}
                        className="flex items-center justify-center px-4 py-2 text-white hover:bg-primary/80 rounded-full shadow-lg transform transition-all duration-300 ease-in-out hover:scale-110">
                        {isDark ? (
                          <Sun
                            size={20}
                            className="transition-transform duration-300 ease-in-out transform hover:rotate-180"
                          />
                        ) : (
                          <Moon
                            size={20}
                            className="transition-transform duration-300 ease-in-out transform hover:rotate-180"
                          />
                        )}
                      </button>
                    </div>
                  </div>
                </div>
                {/* Mobile Header: Two rows (h2 + buttons, then location select) */}
                <div className="px-4 sm:hidden">
                  <div className="flex items-center justify-between mb-2">
                    <h2 className="text-xl font-semibold text-white rounded-lg px-2 py-3 shadow-md">
                      Plot Listings
                    </h2>
                    <div className="flex items-center space-x-2">
                      <button
                        className="px-2 py-2 text-white rounded-full shadow-lg hover:scale-110 transition-transform duration-300"
                        onClick={() => setIsModalOpen(true)}>
                        <List className="text-white" size={18} />
                      </button>
                      <SortModal
                        isOpen={isModalOpen}
                        onClose={() => setIsModalOpen(false)}
                        handleSort={handleSort}
                      />
                      <button
                        onClick={() => setFiltersVisible(!filtersVisible)}
                        className="px-2 py-2 text-white rounded-full shadow-lg hover:scale-110 transition-transform duration-300">
                        <Filter size={18} />
                      </button>
                      <button
                        onClick={toggleTableTheme}
                        className="flex items-center justify-center px-2 py-2 text-white hover:bg-primary/80 rounded-full shadow-lg transform transition-all duration-300 ease-in-out hover:scale-110">
                        {isDark ? (
                          <Sun
                            size={18}
                            className="transition-transform duration-300 ease-in-out transform hover:rotate-180"
                          />
                        ) : (
                          <Moon
                            size={18}
                            className="transition-transform duration-300 ease-in-out transform hover:rotate-180"
                          />
                        )}
                      </button>
                    </div>
                  </div>
                  <LocationSelect onChange={handleFiltersChange} />
                </div>

                <FilterBar
                  onChange={handleFiltersChange}
                  filtersVisible={filtersVisible}
                />
                {mapNotice ? (
                  <p className="px-4 py-2 text-sm text-red-300">{mapNotice}</p>
                ) : null}

                <table
                  className={`min-w-full divide-y rounded-lg shadow-md overflow-hidden ${
                    isDark
                      ? "divide-gray-700 bg-gray-900 text-white"
                      : "divide-gray-200 bg-white text-gray-900"
                  }`}>
                  <thead
                    className={`${
                      isDark ? "bg-gray-800" : "bg-gray-200"
                    } sticky top-0 z-10`}>
                    <TableHeader
                      sortConfig={sortConfig}
                      handleSort={handleSort}
                      searchParams={searchParams}
                    />
                  </thead>
                  <tbody
                    className={`text-sm ${
                      isDark
                        ? "divide-gray-700 text-gray-300"
                        : "divide-gray-200 text-gray-700"
                    } text-center`}>
                    {sortedPlots.map((plot, index) => (
                      <tr
                        key={index}
                        className={
                          isDark
                            ? index % 2 === 0
                              ? "bg-gray-900 hover:bg-blue-600 hover:text-white transition duration-200 ease-in-out cursor-pointer"
                              : "bg-gray-800 hover:bg-blue-600 hover:text-white transition duration-200 ease-in-out cursor-pointer"
                            : index % 2 === 0
                            ? "bg-white hover:bg-blue-100 hover:text-gray-900 transition duration-200 ease-in-out cursor-pointer"
                            : "bg-gray-100 hover:bg-blue-100 hover:text-gray-900 transition duration-200 ease-in-out cursor-pointer"
                        }>
                        <td className="px-4 py-1">
                          {new Date(plot.prop_create_date).toLocaleDateString()}
                        </td>
                        {!searchParams.get("area") && (
                          <td className="px-4 py-1 whitespace-nowrap">
                            {plot.prop_address?.area || ""}
                          </td>
                        )}
                        <td className="px-4 py-1 whitespace-nowrap">
                          {typeof plot.prop_address === "object"
                            ? `${plot.prop_address?.address || ""}`
                            : plot.prop_address}
                        </td>
                        <td className="px-4 py-1 whitespace-nowrap">
                          <ListingLocationButton
                            location={
                              typeof plot.prop_address === "object"
                                ? plot.prop_address?.area
                                : ""
                            }
                            plotNumber={
                              typeof plot.prop_address === "object"
                                ? plot.prop_address?.address
                                : plot.prop_address
                            }
                            onError={setMapNotice}
                          />
                        </td>
                        <td className="px-4 py-1 whitespace-nowrap">
                          {formatPrice(plot.prop_price)}
                        </td>
                        <td className="px-4 py-1 whitespace-nowrap">
                          {formatSize(plot.prop_size)}
                        </td>
                        <td className="px-4 py-1">
                          {plot.prop_type?.sub_type}
                        </td>
                        <td className="px-4 py-1 whitespace-nowrap">
                          {truncateRemarks(plot.prop_description)}
                        </td>
                        <td className="px-4 py-1">
                          <ContactButtons
                            propertyType={"PLOT"}
                            propertyId={plot.prop_userfacing_id}
                            setIsPopupOpen={setIsPopupOpen}
                            setId={setId}
                          />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            {isPopupOpen && (
              <ContactPopup
                id={id}
                onClose={() => setIsPopupOpen(false)}
                propertyType={"PLOT"}
              />
            )}
            {pagination.totalPages > 1 && (
              <PaginationControls
                currentPage={pagination.currentPage}
                totalPages={pagination.totalPages}
                handlePreviousPage={handlePreviousPage}
                handleNextPage={handleNextPage}
              />
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
