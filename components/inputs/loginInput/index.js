import { useState } from "react";
import styles from "./styles.module.scss";
import { BiUser } from "react-icons/bi";
import { SiMinutemailer } from "react-icons/si";
import { IoKeyOutline } from "react-icons/io5";
import { AiOutlineEye, AiOutlineEyeInvisible } from "react-icons/ai";
import { ErrorMessage, useField } from "formik";

export default function LoginInput({ icon, placeholder, type, ...props }) {
  const [field, meta] = useField({ ...props, type });
  const [showPassword, setShowPassword] = useState(false);
  const isPassword = type === "password" || icon === "password";

  return (
    <div
      className={`${styles.input} ${isPassword ? styles.input__password : ""} ${
        meta.touched && meta.error ? styles.error : ""
      }`}
    >
      {icon == "user" ? (
        <BiUser />
      ) : icon == "email" ? (
        <SiMinutemailer />
      ) : icon == "password" ? (
        <IoKeyOutline />
      ) : (
        ""
      )}
      <input
        {...field}
        {...props}
        type={isPassword ? (showPassword ? "text" : "password") : type}
        name={field.name}
        placeholder={placeholder}
      />
      {isPassword && (
        <button
          type="button"
          className={styles.eye__btn}
          onClick={() => setShowPassword((prev) => !prev)}
          aria-label={showPassword ? "Hide password" : "Show password"}
        >
          {showPassword ? <AiOutlineEyeInvisible /> : <AiOutlineEye />}
        </button>
      )}
      {meta.touched && meta.error && (
        <div className={styles.error__popup}>
          <span></span>
          <ErrorMessage name={field.name} />
        </div>
      )}
    </div>
  );
}
