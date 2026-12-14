import './TagList.scss';
import Tag from "../Tag/Tag.tsx";

function TagList ({ tags }: { tags: string[] }) {
  if (!tags.length) return <span className="table__sub">No tags</span>;
  return (
    <div className="tag-list">
      {tags.map((t) => <Tag key={t} name={t}/>)}
    </div>
  );
}

export default TagList;
