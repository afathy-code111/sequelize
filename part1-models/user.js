const { DataTypes } = require("sequelize");
const sequelize = require("../db");

const User = sequelize.define(
  "User",
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    name: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    email: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
      validate: {
        isEmail: {
          msg: "Invalid email format.",
        },
      },
    },
    password: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: {
        checkPasswordLength(val) {
          if (!val || val.length <= 6) {
            throw new Error("Password must be more than 6 chars");
          }
        },
      },
    },
    role: {
      type: DataTypes.ENUM("user", "admin"),
      defaultValue: "user",
    },
  },
  {
    tableName: "Users",
    timestamps: true,
    hooks: {
      beforeCreate(user) {
        checkNameLength(user);
      },
    },
  }
);

function checkNameLength(user) {
  if (!user.name || user.name.trim().length <= 2) {
    throw new Error("Name must be more than 2 chars");
  }
}

module.exports = User;
