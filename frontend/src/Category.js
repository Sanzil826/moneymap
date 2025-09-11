import { useState } from "react";
import Dialog from "./Components/Dialog";
import "./Styles/Utility.css";
import "./Styles/Categorystyle.css";
function Category() {
  const [open, setOpen] = useState(false);
  return (
    <div className="main-content-category">
      <div className="addcategory-section">
        <button className="btn btn-primary" onClick={() => setOpen(true)}>
          <i className="fa-solid fa-plus"></i> Add Category
        </button>
        <Dialog
          isOpen={open}
          onClose={() => setOpen(false)}
          title="Add Category"
        >
          <form>
            <label>
              Category Name
              <input type="text" name="categoryName" required />
            </label>
            <div className="dialog-actions dialog-actions-center">
              <button type="submit" className="btn btn-primary">
                Add
              </button>
            </div>
          </form>
        </Dialog>
      </div>

      <div className="all-category-section">
        <h3>All Category</h3>
        <div className="category-display-section">
          <div className="category1 box">
            <h4>1</h4>
          </div>
          <div className="category1 box">
            <h4>1</h4>
          </div>
          <div className="category1 box">
            <h4>1</h4>
          </div>
          <div className="category1 box">
            <h4>1</h4>
          </div>
          <div className="category1 box">
            <h4>1</h4>
          </div>
          <div className="category1 box">
            <h4>1</h4>
          </div>
          <div className="category1 box">
            <h4>1</h4>
          </div>
          <div className="category1 box">
            <h4>1</h4>
          </div>
          <div className="category1 box">
            <h4>1</h4>
          </div>
          <div className="category1 box">
            <h4>1</h4>
          </div>
          <div className="category1 box">
            <h4>1</h4>
          </div>
          <div className="category1 box">
            <h4>1</h4>
          </div>
          <div className="category1 box">
            <h4>1</h4>
          </div>
          <div className="category1 box">
            <h4>1</h4>
          </div>
          <div className="category1 box">
            <h4>1</h4>
          </div>
          <div className="category1 box">
            <h4>1</h4>
          </div>
          <div className="category1 box">
            <h4>1</h4>
          </div>
          <div className="category1 box">
            <h4>1</h4>
          </div>
          <div className="category1 box">
            <h4>1</h4>
          </div>
          <div className="category1 box">
            <h4>1</h4>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Category;
