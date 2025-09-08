import "./Styles/Utility.css";
import "./Styles/Categorystyle.css";
function Category() {
  return (
    <div className="main-content-category">
      <div className="addcategory-section">
        <button
          className="btn btn-primary"
          onClick={() => (window.location.href = "categoryadd.html")}
        >
          <i className="fa-solid fa-plus"></i>
          <span>Add New Category</span>
        </button>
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
