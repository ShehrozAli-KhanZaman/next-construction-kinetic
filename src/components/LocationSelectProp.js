"use client"

import React, { useState } from "react"
import Select from "react-select"
import { motion } from "framer-motion"
import { locations } from "@/lib/location"

const locationOptions = locations.map((loc) => ({ label: loc, value: loc }))

const dropdownVariants = {
  hidden: { opacity: 0, y: -10 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.3 } },
}

const LocationSelect = ({ onChange, className = "w-full max-w-[275px]" }) => {
  const [selectedLocation, setSelectedLocation] = useState(null)

  const handleAreaChange = (selectedOption) => {
    setSelectedLocation(selectedOption)
    if (onChange) {
      onChange(selectedOption?.value || "")
    }
  }

  return (
    <motion.div
      variants={dropdownVariants}
      initial="hidden"
      animate="visible"
      className={className}>
      <label className="mb-1.5 block text-[11px] font-medium uppercase tracking-wide text-white/45">
        Location
      </label>
      <Select
        options={locationOptions}
        value={selectedLocation}
        onChange={handleAreaChange}
        isClearable
        placeholder="Select location"
        menuPosition="fixed"
        menuPortalTarget={typeof document !== "undefined" ? document.body : null}
        styles={{
          control: (provided, state) => ({
            ...provided,
            backgroundColor: "rgba(12, 24, 36, 0.8)",
            borderColor: state.isFocused ? "#33a137" : "rgba(255,255,255,0.15)",
            borderWidth: "1px",
            borderRadius: "0.75rem",
            minHeight: "42px",
            height: "42px",
            padding: "0 4px",
            color: "white",
            boxShadow: "none",
            "&:hover": {
              borderColor: "rgba(255,255,255,0.35)",
            },
          }),
          menuPortal: (provided) => ({
            ...provided,
            zIndex: 80,
          }),
          valueContainer: (provided) => ({
            ...provided,
            height: "40px",
            padding: "0 8px",
          }),
          indicatorsContainer: (provided) => ({
            ...provided,
            height: "40px",
          }),
          input: (provided) => ({
            ...provided,
            color: "white",
            margin: 0,
            paddingBottom: 0,
            paddingTop: 0,
          }),
          placeholder: (provided) => ({
            ...provided,
            color: "white",
            fontSize: "12px",
          }),
          singleValue: (provided) => ({
            ...provided,
            color: "white",
            fontSize: "12px",
          }),
          menu: (provided) => ({
            ...provided,
            backgroundColor: "#0c1824",
            borderRadius: "0.9rem",
            border: "1px solid rgba(255,255,255,0.12)",
            overflow: "hidden",
            boxShadow: "0 18px 50px rgba(0,0,0,0.45)",
            zIndex: 80,
          }),
          menuList: (provided) => ({
            ...provided,
            maxHeight: "240px",
            padding: "6px",
            overflowY: "auto",
          }),
          option: (provided, state) => ({
            ...provided,
            backgroundColor: state.isSelected
              ? "#33a137"
              : state.isFocused
              ? "rgba(255,255,255,0.08)"
              : "transparent",
            color: "white",
            fontSize: "13px",
            borderRadius: "0.6rem",
            cursor: "pointer",
          }),
          clearIndicator: (provided) => ({
            ...provided,
            color: "#D1D5DB",
            padding: "0 4px",
            "&:hover": {
              color: "white",
            },
          }),
          dropdownIndicator: (provided) => ({
            ...provided,
            color: "#D1D5DB",
            padding: "0 4px",
            "&:hover": {
              color: "white",
            },
          }),
        }}
      />
    </motion.div>
  )
}

export default LocationSelect
