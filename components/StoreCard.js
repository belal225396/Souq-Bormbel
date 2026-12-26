import Link from "next/link";
import { Clock, Star, Truck } from "lucide-react";
import { formatEGP } from "@/lib/constants";

export default function StoreCard({ store }) {
  const isRestaurant = store.store_type === "restaurant";

  return (
    <Link href={`/stores/${store.slug}`} className="store-card">
      <div className="store-cover-wrap">
        <img
          src={store.cover_url || store.logo_url || "/images/cat-grocery.jpg"}
          alt={store.name}
          className="store-cover-img"
          loading="lazy"
        />
        <span className="store-rating-pill">
          <Star size={14} fill="#f59e0b" color="#f59e0b" />
          <span>{Number(store.rating || 4.8).toFixed(1)}</span>
        </span>
        <span className={`store-type-pill ${isRestaurant ? "restaurant" : ""}`}>
          {isRestaurant ? "مطعم" : "متجر معتمد"}
        </span>
      </div>

      <div className="store-card-body">
        <h3 className="store-name">{store.name}</h3>
        <p className="store-desc">{store.description}</p>
        <div className="store-meta-row">
          <span className="store-meta-item">
            <Clock size={14} />
            <span>{store.delivery_time || "25 - 40 دقيقة"}</span>
          </span>
          <span className="store-meta-item">
            <Truck size={14} />
            <span>
              {Number(store.delivery_fee) === 0
                ? "توصيل مجاني"
                : `توصيل ${formatEGP(store.delivery_fee || 15)}`}
            </span>
          </span>
        </div>
      </div>
    </Link>
  );
}
