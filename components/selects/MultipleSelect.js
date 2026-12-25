import React, { useEffect, useState } from "react";
import {
  Input,
  MenuItem,
  FormControl,
  ListItemText,
  Select,
  Checkbox,
  Chip,
  Box,
} from "@mui/material";
import styles from "./styles.module.scss";
import { useField, ErrorMessage } from "formik";

export default function MultipleSelect({
  data,
  handleChange,
  value,
  name,
  header,
  disabled,
  ...rest
}) {
  const [subs, setSubs] = useState(data || []);
  const [field, meta] = useField(rest);
  useEffect(() => {
    setSubs(data);
  }, [data]);
  const result = data.length
    ? data.reduce((obj, cur) => ({ ...obj, [cur._id]: cur.name }), {})
    : {};

  return (
    <div>
      <div
        className={`${styles.header} ${
          meta.error[name] ? styles.header__error : ""
        }`}
      >
        <div className={styles.flex}>
          {meta.error[name] && <img src="../../../images/warning.png" alt="" />}
          {header}
        </div>
        <span>
          {meta.touched && meta.error.subCategories && (
            <div className={styles.error__msg}>
              <span></span>
              <ErrorMessage name={name} />
            </div>
          )}
        </span>
      </div>
      <FormControl sx={{ m: 1, minWidth: 120, width: "100%" }}>
        <Select
          labelId="demo-multiple-checkbox-label"
          id="demo-multiple-checkbox"
          multiple
          value={value}
          onChange={handleChange}
          name={name}
          disabled={disabled}
          input={<Input id="select-multiple-chip" />}
          renderValue={(selected) => (
            <Box sx={{ display: "flex", flexWrap: "wrap" }}>
              {selected.map((val) => (
                <Chip key={val} label={result[val]} sx={{ m: "2px" }} />
              ))}
            </Box>
          )}
        >
          {result &&
            Object.keys(result).map((id) => {
              return (
                <MenuItem key={id} value={id}>
                  <Checkbox checked={value.indexOf(id) > -1} />
                  <ListItemText primary={result[id]} />
                </MenuItem>
              );
            })}
        </Select>
      </FormControl>
    </div>
  );
}
