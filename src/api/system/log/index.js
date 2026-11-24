import request from "@/utils/request";

const LOG_BASE_URL = "/api/v1/logs";

const LogAPI = {
  /**
   * 获取日志分页列表
   */
  getPage(queryParams) {
    return request({
      url: LOG_BASE_URL,
      method: "get",
      params: queryParams,
    });
  },
};

export default LogAPI;
