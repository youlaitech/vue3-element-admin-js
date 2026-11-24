import request from "@/utils/request";

const ANALYTICS_BASE_URL = "/api/v1/analytics";

const AnalyticsAPI = {
  /**
   * 获取访问汇总
   */
  getVisitSummary() {
    return request({
      url: `${ANALYTICS_BASE_URL}/visits/summary`,
      method: "get",
    });
  },

  /**
   * 获取访问趋势
   */
  getVisitTrend(queryParams) {
    return request({
      url: `${ANALYTICS_BASE_URL}/visits/trend`,
      method: "get",
      params: queryParams,
    });
  },

  /**
   * 获取用户汇总
   */
  getUserSummary() {
    return request({
      url: `${ANALYTICS_BASE_URL}/users/summary`,
      method: "get",
    });
  },
};

export default AnalyticsAPI;
