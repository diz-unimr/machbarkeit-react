/* SPDX-FileCopyrightText: Nattika Jugkaeo <nattika.jugkaeo@uni-marburg.de>
	SPDX-License-Identifier: AGPL-3.0-or-later */

import { useEffect } from "react";
import {
  getQueryJobs,
  getSavedQueries,
} from "@app/services/query-management-service";
import useQueryManagementStore from "@app/store/query-management-store";
import { toastError } from "@/app/utils/toastNotification";
import { toastMessages } from "@/app/constants/toastMessages";

const useQueries = () => {
  const queryJobs = useQueryManagementStore((s) => s.queryJobs);
  const savedQueries = useQueryManagementStore((s) => s.savedQueries);

  const setQueryJobs = useQueryManagementStore((s) => s.setQueryJobs);
  const setSavedQueries = useQueryManagementStore((s) => s.setSavedQueries);

  useEffect(() => {
    const fetchQueries = async () => {
      try {
        const [queryJobs, savedQueries] = await Promise.all([
          getQueryJobs(),
          getSavedQueries(),
        ]);

        setQueryJobs(queryJobs);
        setSavedQueries(savedQueries);
      } catch (error) {
        console.error("Failed to load query data:", error);

        toastError(
          toastMessages.error.loadQueryDataTitle,
          toastMessages.error.loadQueryDataDescription,
        );
      }
    };

    fetchQueries();
  }, [setQueryJobs, setSavedQueries]);

  useEffect(() => {
    const hasRunningQuery = queryJobs.some(
      (query) => query.status === "pending",
    );

    if (!hasRunningQuery) return;

    const intervalId = setInterval(async () => {
      const jobs = await getQueryJobs();

      if (jobs) {
        setQueryJobs(jobs);
      }
    }, 5000);

    return () => clearInterval(intervalId);
  }, [queryJobs, setQueryJobs]);

  return {
    queryJobs,
    savedQueries,
  };
};

export default useQueries;
