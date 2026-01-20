import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Typography, useTheme } from "@mui/material";
import {
  ContentDescription,
  ContentHeader,
  FacilitiesContainer,
  FacilityBookButton,
  FacilityContainer,
  FacilityContent,
  FacilityImage,
  MainHeader,
} from "../../styles/pages/FacilitiesPage";
import { Data } from "../data/data";
import axios from "axios";
import { Colors } from "../../styles/theme";
import { useSelector } from "react-redux";

export default function FacilitiesPage() {
  const theme = useTheme();
  const navigate = useNavigate();
  const backend_url = process.env.REACT_APP_BACKEND_URL;
  const [facilityTypeDataList, setFacilityTypeDataList] = useState();

  const isLoggedIn = useSelector((state) => state.user?.isLoggedIn);
  const jwtToken = useSelector((state) => state.user?.jwtToken);
  console.log("isLoggedIn: ", isLoggedIn);

  const handleBookNowNavigation = (id) => {
    console.log("id:", id);
    navigate(`/book/${id}`);
  };
  let sendingRequest = true;
  useEffect(() => {
    if (sendingRequest === true){
      const fetchFacilityTypeData = async () => {
        try {
          const facilityTypeData = await axios.get(`${backend_url}type`,
            {
              headers: {
                Authorization: `Bearer ${jwtToken}`,
              },
            }
          );
          sendingRequest = false;
          // console.log((await facilitiesData).data);
          setFacilityTypeDataList((await facilityTypeData).data);
        } catch (error) {
          console.error("Error fetching data: ", error);
          if (error.response.status === 401) {
            console.log("Unauthorized");
            navigate("/login");
          } else if (error.response.status === 403) {
            console.log("Forbidden");
            alert("You are not authorized to view this page");
            navigate("/");
          }
          setFacilityTypeDataList([]);
        }
      };
      fetchFacilityTypeData();
      sendingRequest = false;
    }
    
  }, []);

  console.log(facilityTypeDataList);
  return (
    <FacilitiesContainer>
      <MainHeader variant="h2">Our Facilities</MainHeader>
      
      {facilityTypeDataList && facilityTypeDataList.length > 0 ? (
        facilityTypeDataList.map((facility, index) => {
          let facilityName =
            facility.type_name.charAt(0).toUpperCase() +
            facility.type_name.slice(1);
          return (
            <FacilityContainer key={index} direction={index % 2 !== 0 ? "left" : "right"}>
              <FacilityImage
                src="./images/main-swimming.jpg"
                alt={facility.alt}
              />
              <FacilityContent>
                <ContentHeader variant="h3">{facilityName}</ContentHeader>
                <ContentDescription>
                  {facility.small_description}
                </ContentDescription>
                <FacilityBookButton
                  variant="contained"
                  onClick={() => handleBookNowNavigation(facility.type_id)}
                >
                  Book Now
                </FacilityBookButton>
              </FacilityContent>
            </FacilityContainer>
          );
        })
      ) : (
        <Typography variant="h4" style={{ color: Colors.secondary }}>
          Loading...
        </Typography>
      )}
    </FacilitiesContainer>
  );
}
